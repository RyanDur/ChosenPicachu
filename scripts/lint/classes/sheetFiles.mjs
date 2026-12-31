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

const sheetsIn = directories => directories.flatMap(directory => namesIn(directory)
  .filter(name => name.endsWith('.css')).map(name => join(directory, name)));

const textOf = file => unlessGone(() => readFileSync(file, 'utf8'), '');

const stampOf = paths => paths.map(path => `${path} ${maybe(statSync(path, {throwIfNoEntry: false}))
  .map(({mtimeMs, ctimeMs, size, ino}) => [mtimeMs, ctimeMs, size, ino].join(' ')).orElse('gone')}`).join('\n');

export const sheetFiles = {namesIn, foldersUnder, sheetsIn, textOf, stampOf};
