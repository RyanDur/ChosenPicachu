import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {has, maybe, not} from '@ryandur/sand';
import {sitePaths} from './sitePaths.mjs';

/**
 * @param {string} directory
 * @return {string[]}
 */
const sourceFiles = directory => readdirSync(directory, {withFileTypes: true}).flatMap(entry =>
  entry.isDirectory() ? sourceFiles(join(directory, entry.name))
    : /\.tsx?$/.test(entry.name) && not(entry.name.endsWith('.d.ts')) ? [join(directory, entry.name)] : []);

/** @param {string} names */
const namesIn = names => names.split(',')
  .map(name => name.replace(/^\s*type\s+/, '').split(/\s+as\s+/)[0].trim())
  .filter(name => name !== '');

/** @param {string} file */
const importsIn = file => [...readFileSync(file, 'utf8').matchAll(/(?:import|export)\s+(?:type\s+)?\{([^}]*)}\s+from\s+'([^']+)'/g)]
  .map(([, names, specifier]) => ({names: namesIn(names), specifier}));

/** @type {Map<string, Set<string>> | undefined} */
let wanted;

/**
 * @param {Map<string, Set<string>>} into
 * @param {string} file
 */
const noteWhatLeaves = (into, file) => importsIn(file).forEach(({names, specifier}) => {
  const {directory} = sitePaths.resolved(specifier, file);
  if (not(has(directory)) || sitePaths.inside(directory, file)) return;
  const needed = maybe(into.get(directory)).orElse(new Set());
  names.forEach(name => needed.add(name));
  into.set(directory, needed);
});

/** @param {string} directory */
export const wantedExports = directory => {
  if (not(has(wanted))) {
    wanted = new Map();
    [sitePaths.src, join(sitePaths.root, 'backend')].flatMap(sourceFiles).forEach(file => noteWhatLeaves(wanted, file));
  }
  return maybe(wanted.get(directory)).orElse(new Set());
};
