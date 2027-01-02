import { execFileSync } from 'node:child_process';
import { readRootVersion, syncVersion } from './sync-version.mjs';

const SEMVER_REGEX = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

function bumpVersion(current, bumpType) {
  if (SEMVER_REGEX.test(bumpType)) {
    return bumpType;
  }
  const [major, minor, patch] = current.split('-')[0].split('.').map(Number);
  switch (bumpType) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(
        `Usage: node scripts/release.mjs <patch|minor|major|X.Y.Z> [--dry-run] [--no-push]`,
      );
  }
}

function run(cmd, args, dryRun = false) {
  const rendered = `${cmd} ${args.join(' ')}`;
  if (dryRun) {
    console.log(`[dry-run] ${rendered}`);
    return '';
  }
  return execFileSync(cmd, args, { stdio: 'inherit' });
}

const args = process.argv.slice(2);
const bumpArg = args.find((a) => !a.startsWith('--'));
const dryRun = args.includes('--dry-run');
const noPush = args.includes('--no-push');

if (!bumpArg) {
  throw new Error(
    'Please specify a bump type: patch | minor | major | X.Y.Z (optional: --dry-run, --no-push)',
  );
}

const current = readRootVersion();
const next = bumpVersion(current, bumpArg);
const tag = `v${next}`;

console.log(`Preparing semantic release: ${current} -> ${next} (${tag})`);

if (!dryRun) {
  syncVersion(next);
}

run(
  'git',
  [
    'add',
    'VERSION',
    'landing/package.json',
    'frontend/package.json',
    'backend/package.json',
    'landing/public/version.json',
    'frontend/public/version.json',
  ],
  dryRun,
);
run('git', ['commit', '-m', `chore(release): ${tag}`], dryRun);
run('git', ['tag', '-a', tag, '-m', `Release ${tag}`], dryRun);

if (!noPush) {
  run('git', ['push', 'origin', 'HEAD'], dryRun);
  run('git', ['push', 'origin', tag], dryRun);
  run(
    'gh',
    ['release', 'create', tag, '--title', `Livacord ${tag}`, '--generate-notes'],
    dryRun,
  );
  console.log(`GitHub release ${tag} created successfully.`);
} else {
  console.log(`Local release commit and tag ${tag} created (--no-push).`);
}
