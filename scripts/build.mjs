import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
await rm(path.join(root, 'dist'), { recursive: true, force: true });
await mkdir(path.join(root, 'dist'), { recursive: true });
await cp(path.join(root, 'web'), path.join(root, 'dist'), { recursive: true });
const version = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
await writeFile(path.join(root, 'dist/version.json'), JSON.stringify({ version }));
if (process.argv.includes('--android')) {
  const target = path.join(root, 'android/app/src/main/assets/game');
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  await cp(path.join(root, 'dist'), target, { recursive: true });
  console.log('Android: recursos locales actualizados.');
}
console.log(`Nucita ${version}: web compilada en dist/.`);
