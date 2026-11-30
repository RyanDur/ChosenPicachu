import {registerHooks} from 'node:module';
import {existsSync, statSync} from 'node:fs';
import {extname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {empty, not} from '@ryandur/sand';

const isDirectory = path => existsSync(path) && statSync(path).isDirectory();

const fileFor = path => {
  if (isDirectory(path) && existsSync(join(path, 'index.ts'))) return join(path, 'index.ts');
  if (extname(path) === '' && existsSync(`${path}.ts`)) return `${path}.ts`;
  return path;
};

registerHooks({
  resolve(specifier, context, next) {
    if (not(specifier.startsWith('.')) || empty(context.parentURL)) return next(specifier, context);
    if (context.parentURL.includes('/node_modules/')) return next(specifier, context);
    const path = fileURLToPath(new URL(specifier, context.parentURL));
    const file = fileFor(path);
    return file === path ? next(specifier, context) : next(pathToFileURL(file).href, context);
  }
});
