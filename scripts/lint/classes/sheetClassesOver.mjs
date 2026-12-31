import {has, not} from '@ryandur/sand';
import {relative} from 'node:path';
import {styleText} from '../syntax/index.mjs';
import {sheetFiles} from './sheetFiles.mjs';

const selectorsOf = sheet => [...styleText.withoutComments(sheetFiles.textOf(sheet)).matchAll(/([^{};]+)\{/g)]
  .map(([, selector]) => selector.trim())
  .filter(selector => not(selector.startsWith('@')))
  .map(selector => selector.replace(/"[^"]*"|'[^']*'/g, ''));

const classesIn = selector => [...selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(([, name]) => name);

const stampOfBoth = (directories, sheets) => `${sheetFiles.stampOf(directories)}\n${sheetFiles.stampOf(sheets)}`;

/**
 * @param {string} src
 * @returns {() => {own: Set<string>, shared: Set<string>, bySheet: Map<string, Set<string>>}}
 */
export const sheetClassesOver = src => {
  /** @type {(sheet: string) => boolean} */
  const isShared = sheet => {
    const path = relative(src, sheet);
    return path.startsWith('styles/') || path === 'index.css';
  };

  /** @param {string[]} sheets */
  const readingOf = sheets => {
    /** @type {Map<string, Set<string>>} */
    const bySheet = new Map(sheets.map(sheet => [sheet, new Set(selectorsOf(sheet).flatMap(classesIn))]));
    /** @param {(sheet: string) => boolean} chosen */
    const readBy = chosen => [...bySheet].filter(([sheet]) => chosen(sheet)).flatMap(([, names]) => [...names]);
    const shared = new Set(readBy(isShared));
    const own = new Set(readBy(sheet => not(isShared(sheet))).filter(name => not(shared.has(name))));
    return {own, shared, bySheet};
  };

  const stampedFolders = (triesLeft = 3) => {
    const directories = sheetFiles.foldersUnder(src);
    const stamp = sheetFiles.stampOf(directories);
    if (sheetFiles.foldersUnder(src).join('\n') === directories.join('\n')) return {directories, stamp};
    return triesLeft === 0 ? {directories, stamp: 'unsettled'} : stampedFolders(triesLeft - 1);
  };

  let lastRead = {directories: [], sheets: [], stamp: '', reading: readingOf([])};

  // WebStorm's ESLint service keeps one process across branch switches.
  return () => {
    const {directories: watched, sheets: read, stamp: stamped} = lastRead;
    if (has(watched) && stampOfBoth(watched, read) === stamped) return lastRead.reading;
    const {directories, stamp} = stampedFolders();
    const sheets = sheetFiles.foundIn(directories);
    lastRead = {directories, sheets, stamp: `${stamp}\n${sheetFiles.stampOf(sheets)}`, reading: readingOf(sheets)};
    return lastRead.reading;
  };
};
