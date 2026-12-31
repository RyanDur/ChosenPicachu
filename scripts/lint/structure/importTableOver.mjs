import {empty} from '@ryandur/sand';
import {diskFiles} from '../diskFiles.mjs';
import {siteImports} from './siteImports.mjs';

const patienceMilliseconds = 1000;

const readingOf = (directories, tableOf) => {
  const {folders, stamp} = diskFiles.stampedFolders(directories);
  const files = siteImports.filesIn(folders);
  return {watched: [...folders, ...files], stamp: `${stamp}\n${diskFiles.stampOf(files)}`, table: tableOf(files)};
};

/**
 * WebStorm's ESLint service keeps one process while files change, and a look before every file would slow the lint.
 * @template T
 * @param {string[]} directories
 * @param {(files: string[]) => T} tableOf
 * @returns {() => T} the table as the files stood within the last second
 */
export const importTableOver = (directories, tableOf) => {
  let lookedAt = -Infinity;
  let reading = {watched: [], stamp: '', table: tableOf([])};
  return () => {
    if (performance.now() - lookedAt < patienceMilliseconds) return reading.table;
    if (empty(reading.watched) || diskFiles.stampOf(reading.watched) !== reading.stamp) {
      reading = readingOf(directories, tableOf);
    }
    lookedAt = performance.now();
    return reading.table;
  };
};
