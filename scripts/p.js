const { execSync, spawnSync } = require('child_process');

if (process.env.PODPOCKET_PUSHING === '1') {
  process.exit(0);
}

execSync('node scripts/up-version.js', { stdio: 'inherit' });

const extraArgs = process.argv.slice(2);
const pushArgs =
  extraArgs.length > 0
    ? ['push', ...extraArgs]
    : ['push', '--set-upstream', 'origin', 'HEAD'];

const result = spawnSync(
  'git',
  ['-c', 'alias.push=', '-c', 'alias.p=', ...pushArgs],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      HUSKY: '0',
      PODPOCKET_PUSHING: '1',
    },
  }
);

process.exit(result.status === null ? 1 : result.status);
