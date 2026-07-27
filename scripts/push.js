const { execSync, spawnSync } = require('child_process');

execSync('node scripts/up-version.js', { stdio: 'inherit' });

const result = spawnSync('git', ['push', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: {
    ...process.env,
    HUSKY: '0',
  },
});

process.exit(result.status === null ? 1 : result.status);
