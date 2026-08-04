const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const bumpAliases = {
  pa: 'patch',
  mi: 'minor',
  ma: 'major',
};

const bumpArg = process.argv[2] || 'mi';
const bumpType = bumpAliases[bumpArg];

if (!bumpType) {
  console.error(`Invalid bump type "${bumpArg}". Use pa, mi, or ma.`);
  process.exit(1);
}

function bumpVersion(version, type) {
  const [major = 0, minor = 0, patch = 0] = version.split('.').map(Number);

  if (type === 'major') {
    return `${major + 1}.0.0`;
  }

  if (type === 'minor') {
    return `${major}.${minor + 1}.0`;
  }

  return `${major}.${minor}.${patch + 1}`;
}

const pkgPath = path.join(process.cwd(), 'package.json');

try {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const current = pkg.version || '0.0.0';
  const newVersion = bumpVersion(current, bumpType);

  pkg.version = newVersion;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

  console.log(`Version ${current} → ${newVersion} (${bumpType})`);

  execSync('git add package.json');
  if (fs.existsSync(path.join(process.cwd(), 'yarn.lock'))) {
    execSync('git add yarn.lock');
  }
  if (fs.existsSync(path.join(process.cwd(), 'package-lock.json'))) {
    execSync('git add package-lock.json');
  }
  execSync(`git commit -m "chore: bump version to ${newVersion}"`);
} catch (error) {
  console.error('Failed to bump version:', error.message);
  process.exit(1);
}
