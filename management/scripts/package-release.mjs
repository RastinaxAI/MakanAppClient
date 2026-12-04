import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !/^--label=[a-z0-9][a-z0-9-]{0,39}$/.test(args[0])))
  throw new Error('Usage: npm run release:package -- [--label=release-id]');
const label = args[0]?.slice('--label='.length);
const date = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tehran',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
  .format(new Date())
  .replaceAll('-', '');
const destination = path.join(root, 'release');
const filename = `MakanManagement-server-${date}${label ? '-' + label : ''}.tar.gz`;
const files = [
  '.dockerignore',
  '.env.docker.example',
  '.env.example',
  '.gitattributes',
  '.gitignore',
  'Dockerfile',
  'compose.yaml',
  'setup.sh',
  'README.md',
  'package.json',
  'package-lock.json',
  'next.config.ts',
  'next-env.d.ts',
  'tsconfig.json',
  'postcss.config.mjs',
  'contracts/platform-permissions.json',
  'contracts/error-handling.sources.json',
  'contracts/integration-f7d0466.sources.json',
  'contracts/integration-69cdbf6.sources.json',
  'scripts/docker-start.mjs',
  'docs/SERVER.md',
  'docs/DEVELOPMENT.md',
  'docs/LIBRARY.md',
  'docs/FINANCE.md',
  'docs/INTEGRATION-154c437.md',
  'docs/INTEGRATION-80c2e61.md',
  'docs/INTEGRATION-VNEXT.md',
  'docs/INTEGRATION-6f8edf8.md',
  'docs/INTEGRATION-e5bd3ea.md',
  'docs/INTEGRATION-484e448.md',
  'docs/INTEGRATION-6741767.md',
  'docs/INTEGRATION-ac9a239.md',
  'docs/INTEGRATION-f8178a4.md',
  'docs/INTEGRATION-f7d0466.md',
  'docs/INTEGRATION-69cdbf6.md',
  'docs/PERSONAL-CLASSES.md',
];
async function collect(directory) {
  for (const entry of (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const relative = `${directory}/${entry.name}`;
    if (entry.isSymbolicLink()) throw new Error(`Symlink is not allowed in release: ${relative}`);
    if (entry.isDirectory()) await collect(relative);
    else if (entry.isFile()) files.push(relative);
    else throw new Error(`Unsupported release file: ${relative}`);
  }
}
await collect('src');
await collect('public');
const manifest = [];
for (const file of files) {
  const resolved = path.resolve(root, file);
  if (!resolved.startsWith(root + path.sep) || /[\r\n]/.test(file))
    throw new Error('Invalid release path');
  const stat = await fs.lstat(resolved);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`Invalid release input: ${file}`);
  const bytes = await fs.readFile(resolved);
  manifest.push({
    file,
    bytes: bytes.length,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
  });
}
await fs.mkdir(destination, { recursive: true });
const result = spawnSync('tar', ['-czf', path.join(destination, filename), '--', ...files], {
  cwd: root,
  encoding: 'utf8',
  windowsHide: true,
});
if (result.error || result.status !== 0)
  throw result.error ?? new Error(result.stderr || 'tar failed');
const archive = await fs.readFile(path.join(destination, filename));
const hash = crypto.createHash('sha256').update(archive).digest('hex');
await fs.writeFile(path.join(destination, `${filename}.sha256`), `${hash}  ${filename}\n`);
const manifestJson =
  JSON.stringify(
    { archive: filename, bytes: archive.length, sha256: hash, files: manifest },
    null,
    2,
  ) + '\n';
await fs.writeFile(path.join(destination, `${filename}.manifest.json`), manifestJson);
await fs.writeFile(path.join(destination, 'manifest.json'), manifestJson);
console.log(
  JSON.stringify({
    archive: `release/${filename}`,
    files: files.length,
    bytes: archive.length,
    sha256: hash,
  }),
);
