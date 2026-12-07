import { cp, mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

// Only static client files enter the Pages artifact; never upload server bundles.
const candidates = ['dist/client', '.output/public'];
let source: string | undefined;
for (const candidate of candidates) {
  try { await access(resolve(candidate, 'index.html')); source = candidate; break; } catch { /* Try next supported output layout. */ }
}
if (!source) throw new Error('GitHub Pages shell was not generated: expected dist/client/index.html or .output/public/index.html.');
const destination = 'dist/pages';
const html = await readFile(resolve(source, 'index.html'), 'utf8');
if (!html.includes('/field-notes-harvest/')) throw new Error('The generated shell is missing the required GitHub repository base path.');
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });
// Fixed routes return 200; arbitrary local record IDs mount from the 404 shell.
for (const route of ['analyze', 'dashboard', 'about']) {
  await mkdir(resolve(destination, route), { recursive: true });
  await writeFile(resolve(destination, route, 'index.html'), html);
}
await writeFile(resolve(destination, '404.html'), html);
await writeFile(resolve(destination, '.nojekyll'), '');
console.log(`GitHub Pages artifact prepared in ${destination} from ${source}; all five routes use the existing TanStack router.`);
