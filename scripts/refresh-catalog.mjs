// Rebuilds data/ from the museum's gallery, but keeps the committed copy when nothing changed,
// when the museum site can't be reached, or when the new catalog looks incomplete.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const restore = (why, warn = true) => {
  rmSync('data', { recursive: true, force: true });
  git('checkout', 'HEAD', '--', 'data');
  console.log(`${warn ? '::warning::' : ''}Keeping the current catalog: ${why}`);
};
const read = (text) => { const { generated, ...rest } = JSON.parse(text); return rest; };

const before = read(git('show', 'HEAD:data/tree.json'));
rmSync('data', { recursive: true, force: true });
let failed = null;
try { execFileSync('node', ['scripts/build-catalog.mjs'], { stdio: 'inherit' }); } catch (e) { failed = e; }

if (failed) restore('the museum site could not be read');
else {
  const after = read(readFileSync('data/tree.json', 'utf8'));
  const files = git('status', '--porcelain', '--', 'data').split('\n').filter(Boolean).map((l) => l.slice(3));
  if (after.total < before.total * 0.9) restore(`the new one has ${after.total} photos, down from ${before.total}`);
  else if (files.every((f) => f === 'data/tree.json') && JSON.stringify(after) === JSON.stringify(before)) restore('nothing changed', false);
  else console.log(`Catalog changed: ${before.total} -> ${after.total} photos, ${files.length} files`);
}
