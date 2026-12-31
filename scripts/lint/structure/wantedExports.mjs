import {join} from 'node:path';
import {has, maybe, not} from '@ryandur/sand';
import {siteImports} from './siteImports.mjs';
import {sitePaths} from './sitePaths.mjs';

/** @type {Map<string, Set<string>> | undefined} */
let wanted;

/**
 * @param {Map<string, Set<string>>} into
 * @param {string} file
 */
const noteWhatLeaves = (into, file) => siteImports.readBy(file).forEach(({names, specifier}) => {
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
    [sitePaths.src, join(sitePaths.root, 'backend')].flatMap(siteImports.filesIn).forEach(file => noteWhatLeaves(wanted, file));
  }
  return maybe(wanted.get(directory)).orElse(new Set());
};
