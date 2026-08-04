const { execSync, spawnSync } = require('child_process');

const bumpAliases = new Set(['pa', 'mi', 'ma']);
const args = process.argv.slice(2);

let bump = 'mi';
let pushExtra = args;

if (args[0] && bumpAliases.has(args[0])) {
  bump = args[0];
  pushExtra = args.slice(1);
}

execSync(`node scripts/up-version.js ${bump}`, { stdio: 'inherit' });

const pushArgs =
  pushExtra.length > 0
    ? ['push', ...pushExtra]
    : ['push', '--set-upstream', 'origin', 'HEAD'];

const result = spawnSync('git', pushArgs, {
  stdio: 'inherit',
});

process.exit(result.status === null ? 1 : result.status);
