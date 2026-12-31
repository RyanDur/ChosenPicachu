import {has, maybe, not} from '@ryandur/sand';
import {importTableOver} from './importTableOver.mjs';
import {siteImports} from './siteImports.mjs';
import {sitePaths} from './sitePaths.mjs';

/** @param {string} file */
const leavingFor = file => siteImports.readBy(file)
  .map(({names, specifier}) => ({names, directory: sitePaths.resolved(specifier, file).directory}))
  .filter(({directory}) => has(directory) && not(sitePaths.inside(directory, file)));

/** @param {string[]} files */
const readsByDirectory = files => Map.groupBy(files.flatMap(leavingFor), ({directory}) => directory);

/**
 * @param {string[]} directories
 * @returns {(directory: string) => Set<string>} the names files outside the directory import from it
 */
export const wantedExportsOver = directories => {
  const reads = importTableOver(directories, readsByDirectory);
  return directory => new Set(maybe(reads().get(directory)).orElse([]).flatMap(({names}) => names));
};
