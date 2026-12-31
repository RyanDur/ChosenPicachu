import {maybe, not} from '@ryandur/sand';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';

/**
 * @template T
 * @param {() => T} read
 * @param {T} gone
 * @returns {T}
 */
const unlessGone = (read, gone) => {
  try {
    return read();
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return gone;
    throw error;
  }
};

const entriesIn = directory => unlessGone(() => readdirSync(directory, {withFileTypes: true}), []);

/** @param {string} directory */
const namesIn = directory => entriesIn(directory).filter(entry => not(entry.isDirectory())).map(({name}) => name);

/**
 * @param {string} directory
 * @returns {string[]}
 */
const foldersUnder = directory => [directory, ...entriesIn(directory)
  .filter(entry => entry.isDirectory()).flatMap(({name}) => foldersUnder(join(directory, name)))];

const textOf = file => unlessGone(() => readFileSync(file, 'utf8'), '');

const stampOf = paths => paths.map(path => `${path} ${maybe(statSync(path, {throwIfNoEntry: false}))
  .map(({mtimeMs, ctimeMs, size, ino}) => [mtimeMs, ctimeMs, size, ino].join(' ')).orElse('gone')}`).join('\n');

/**
 * A folder made between the listing and the stamp would never be watched, so a listing that changed is made again.
 * @param {string[]} directories
 * @param {number} [triesLeft]
 * @returns {{folders: string[], stamp: string}}
 */
const stampedFolders = (directories, triesLeft = 3) => {
  const folders = directories.flatMap(foldersUnder);
  const stamp = stampOf(folders);
  if (directories.flatMap(foldersUnder).join('\n') === folders.join('\n')) return {folders, stamp};
  return triesLeft === 0 ? {folders, stamp: 'unsettled'} : stampedFolders(directories, triesLeft - 1);
};

export const diskFiles = {namesIn, foldersUnder, textOf, stampOf, stampedFolders};
