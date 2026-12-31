// Copies the files the app serves into dist/ and stamps the service worker with this build's version,
// so installed copies pick up the update. Vercel runs this on every deploy.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';

const ROOT = new URL('../', import.meta.url);
const DIST = new URL('dist/', ROOT);
const SKIP = new Set(['dist', 'node_modules', 'scripts', 'tests', 'package.json', 'package-lock.json', 'vercel.json', 'README.md']);

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST);
for (const name of await readdir(ROOT)) {
  if (SKIP.has(name) || name.startsWith('.')) continue;
  await cp(new URL(name, ROOT), new URL(name, DIST), { recursive: true });
}

const sha = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || 'local';
const version = `${sha.slice(0, 7)}-${Date.now().toString(36)}`;
const sw = await readFile(new URL('sw.js', DIST), 'utf8');
const stamped = sw.replace(/const VERSION = '[^']*'/, `const VERSION = '${version}'`);
if (stamped === sw) throw new Error('service worker version was not stamped');
await writeFile(new URL('sw.js', DIST), stamped);

const { total } = JSON.parse(await readFile(new URL('data/tree.json', DIST), 'utf8'));
if (!total) throw new Error('the collection catalog is empty');
console.log(`Built ${version} with ${total} photos`);
