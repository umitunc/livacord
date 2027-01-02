import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRootVersion, syncVersion } from './sync-version.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SSH_HOST = process.env.LIVACORD_SSH_HOST || 'truncgil_ubuntu';
const REMOTE_ROOT =
  process.env.LIVACORD_REMOTE_ROOT || '/home/truncgil/web/livacord.truncgil.com/public_html';
const PUBLIC_URL = process.env.LIVACORD_PUBLIC_URL || 'https://livacord.truncgil.com';
const skipBuild = process.argv.includes('--skip-build');
const dryRun = process.argv.includes('--dry-run');

function run(cmd, cwd = ROOT_DIR) {
  console.log(`\n> ${cmd}`);
  if (dryRun) return;
  execSync(cmd, { cwd, stdio: 'inherit' });
}

function uploadDir(localDist, remoteDir, preserveNames = []) {
  if (!fs.existsSync(localDist)) {
    throw new Error(`Missing build directory: ${localDist}`);
  }
  console.log(`\nUploading ${localDist} -> ${SSH_HOST}:${remoteDir}`);
  if (dryRun) return;

  run(`ssh -n -o BatchMode=yes -o ConnectTimeout=15 ${SSH_HOST} "mkdir -p ${remoteDir}"`);

  if (preserveNames.length === 0) {
    // Clean target dir completely for isolated subpath (/app)
    run(`ssh -n -o BatchMode=yes -o ConnectTimeout=15 ${SSH_HOST} "rm -rf ${remoteDir}/*"`);
  } else {
    // Clean landing root while preserving app/ and other named entries
    const findExcludes = preserveNames.map((name) => `! -name '${name}'`).join(' ');
    run(
      `ssh -n -o BatchMode=yes -o ConnectTimeout=15 ${SSH_HOST} "find ${remoteDir} -mindepth 1 -maxdepth 1 ${findExcludes} -exec rm -rf {} +"`,
    );
  }

  run(
    `tar -C "${localDist}" -czf - . | ssh -o BatchMode=yes -o ConnectTimeout=15 ${SSH_HOST} "tar -xzf - -C ${remoteDir}"`,
  );
}

const version = readRootVersion();
console.log(`Publishing Livacord v${version} to ${PUBLIC_URL} (landing) and ${PUBLIC_URL}/app (app)`);

if (!dryRun) {
  syncVersion(version);
}

if (!skipBuild) {
  run('npm run build', path.join(ROOT_DIR, 'landing'));
  run('npm run build', path.join(ROOT_DIR, 'frontend'));
  run('npm run check:dist', path.join(ROOT_DIR, 'frontend'));
}

uploadDir(path.join(ROOT_DIR, 'landing', 'dist'), REMOTE_ROOT, ['app']);
uploadDir(path.join(ROOT_DIR, 'frontend', 'dist'), `${REMOTE_ROOT}/app`);

if (!dryRun) {
  console.log('\nVerifying live endpoints...');
  for (const url of [
    `${PUBLIC_URL}/`,
    `${PUBLIC_URL}/app/`,
    `${PUBLIC_URL}/version.json`,
    `${PUBLIC_URL}/app/version.json`,
  ]) {
    const res = await fetch(url, { method: 'GET' });
    console.log(`  ${res.status} ${url}`);
    if (!res.ok) {
      throw new Error(`Endpoint verification failed: ${url} returned HTTP ${res.status}`);
    }
  }
}

console.log(`\nPublish completed for Livacord v${version}!`);
