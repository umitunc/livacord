import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEMVER_REGEX = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

const PACKAGE_TARGETS = [
  'landing/package.json',
  'frontend/package.json',
  'backend/package.json',
];

const PUBLIC_VERSION_TARGETS = [
  'landing/public/version.json',
  'frontend/public/version.json',
];

export function readRootVersion() {
  const versionPath = path.join(ROOT_DIR, 'VERSION');
  const raw = fs.readFileSync(versionPath, 'utf8').trim();
  if (!SEMVER_REGEX.test(raw)) {
    throw new Error(`Invalid semantic version in VERSION: "${raw}"`);
  }
  return raw;
}

export function syncVersion(targetVersion) {
  const version = targetVersion ?? readRootVersion();
  if (!SEMVER_REGEX.test(version)) {
    throw new Error(`Invalid semantic version: "${version}"`);
  }

  fs.writeFileSync(path.join(ROOT_DIR, 'VERSION'), `${version}\n`, 'utf8');

  for (const relPath of PACKAGE_TARGETS) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) continue;
    const pkg = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    pkg.version = version;
    fs.writeFileSync(absPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  }

  const payload = JSON.stringify(
    {
      version,
      tag: `v${version}`,
      updatedAt: new Date().toISOString(),
    },
    null,
    2,
  );

  for (const relPath of PUBLIC_VERSION_TARGETS) {
    const absPath = path.join(ROOT_DIR, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, `${payload}\n`, 'utf8');
  }

  return version;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argIdx = process.argv.indexOf('--version');
  const explicit = argIdx !== -1 ? process.argv[argIdx + 1] : undefined;
  const synced = syncVersion(explicit);
  console.log(`Synced VERSION, package.json files, and public version.json to ${synced}`);
}
