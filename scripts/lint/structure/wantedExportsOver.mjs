import {has, maybe, not} from '@ryandur/sand';
import {importsOver} from './importsOver.mjs';
import {siteImports} from './siteImports.mjs';
import {sitePaths} from './sitePaths.mjs';

/** @param {string} file */
const leavingFor = file => siteImports.readBy(file)
  .map(({names, specifier}) => ({names, directory: sitePaths.resolved(specifier, file).directory}))
  .filter(({directory}) => has(directory) && not(sitePaths.inside(directory, file)));

/** @param {string[]} files */
const importsByDirectory = files => Map.groupBy(files.flatMap(leavingFor), ({directory}) => directory);

/**
 * @param {string[]} directories
 * @returns {(directory: string) => Set<string>} the names files outside the directory import from it
 */
export const wantedExportsOver = directories => {
  const imports = importsOver(directories, importsByDirectory);
  return directory => new Set(maybe(imports().get(directory)).orElse([]).flatMap(({names}) => names));
};
