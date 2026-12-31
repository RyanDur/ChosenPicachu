import {existsSync, readFileSync, statSync} from 'node:fs';
import {dirname, join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {has, maybe, not, nothing, some} from '@ryandur/sand';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const src = join(root, 'src');
const aliases = {'@components': 'src/components', '@navigation': 'src/navigation', '@banners': 'src/banners', '@feedback': 'src/feedback', '@environment': 'src/environment', '@frame': 'src/frame', '@page': 'src/page', '@pageName': 'src/pageName', '@pages': 'src/pages', '@transport': 'src/transport', '@__test_support': 'src/__test_support'};
const code = /\.(ts|tsx)$/;
const styleSheet = /\.css$/;
const indexNames = ['index.ts', 'index.tsx'];

const routeModules = new Set([
  'src/root.tsx', 'src/routes.ts',
  ...[...readFileSync(join(src, 'routes.ts'), 'utf8').matchAll(/'(pages\/[^']+\.tsx)'/g)].map(([, path]) => `src/${path}`)
]);

/** @param {string} file */
const fromRoot = file => relative(root, file).split(sep).join('/');
/** @param {string} file */
const isIndex = file => indexNames.some(name => file.endsWith(`/${name}`));
/** @param {string} file */
const isTestPlace = file => /\/__tests__\/|\/__test_support\//.test(`/${file}`);
/** @param {string} path */
const isDirectory = path => existsSync(path) && statSync(path).isDirectory();

/**
 * @param {string} specifier
 * @param {string} fromFile
 * @return {string} the path it names, or nothing for a package
 */
const pathNamedBy = (specifier, fromFile) => {
  const prefix = Object.keys(aliases).find(alias => specifier === alias || specifier.startsWith(`${alias}/`));
  return has(prefix) ? join(root, aliases[prefix], specifier.slice(prefix.length))
    : specifier.startsWith('.') ? join(dirname(fromFile), specifier) : '';
};

/**
 * @param {string} specifier
 * @param {string} fromFile
 * @return {{directory?: string, file?: string}}
 */
const resolved = (specifier, fromFile) => {
  const base = pathNamedBy(specifier, fromFile);
  if (specifier.includes('?') || base === '') return {};
  if (isDirectory(base)) return {directory: base};
  const file = maybe(['.ts', '.tsx'].map(extension => base + extension).find(existsSync))
    .or(() => (code.test(base) || styleSheet.test(base)) && existsSync(base) ? some(base) : nothing()).orElse('');
  if (not(has(file))) return {};
  return isIndex(file) ? {directory: dirname(file)} : {file};
};

/**
 * @param {string} directory
 * @param {string} file
 */
const inside = (directory, file) => not(relative(directory, file).startsWith('..'));

export const sitePaths = {
  root, src, routeModules, fromRoot, isIndex, isTestPlace, isDirectory, pathNamedBy, resolved, inside
};
