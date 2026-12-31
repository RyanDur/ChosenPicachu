import {empty} from '@ryandur/sand';
import {diskFiles} from '../diskFiles.mjs';
import {siteImports} from './siteImports.mjs';

const patienceMilliseconds = 1000;

const readingOf = (directories, importsIn) => {
  const {folders, stamp} = diskFiles.stampedFolders(directories);
  const files = siteImports.filesIn(folders);
  return {watched: [...folders, ...files], stamp: `${stamp}\n${diskFiles.stampOf(files)}`, imports: importsIn(files)};
};

/**
 * WebStorm's ESLint service keeps one process while files change, and a look before every file would slow the lint.
 * @template T
 * @param {string[]} directories
 * @param {(files: string[]) => T} importsIn
 * @returns {() => T} the imports as the files stood within the last second
 */
export const importsOver = (directories, importsIn) => {
  let lookedAt = -Infinity;
  let reading = {watched: [], stamp: '', imports: importsIn([])};
  return () => {
    if (performance.now() - lookedAt < patienceMilliseconds) return reading.imports;
    if (empty(reading.watched) || diskFiles.stampOf(reading.watched) !== reading.stamp) {
      reading = readingOf(directories, importsIn);
    }
    lookedAt = performance.now();
    return reading.imports;
  };
};
