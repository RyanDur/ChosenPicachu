import {join} from 'node:path';
import {maybe, not} from '@ryandur/sand';
import {diskFiles} from '../diskFiles.mjs';

/** @param {string[]} folders */
const filesIn = folders => folders.flatMap(folder => diskFiles.namesIn(folder)
  .filter(name => /\.tsx?$/.test(name) && not(name.endsWith('.d.ts'))).map(name => join(folder, name)));

/** @param {string} names */
const namesIn = names => names.split(',')
  .map(name => name.replace(/^\s*type\s+/, '').split(/\s+as\s+/)[0].trim())
  .filter(name => name !== '');

const imports = /(?:\b(?:import|export)\s+(?:[^'"`;]*?\sfrom\s+)?|\bimport\()'([^']+)'/g;

/**
 * @param {string} file
 * @return {{names: string[], specifier: string}[]} the names are those in braces
 */
const readBy = file => [...diskFiles.textOf(file).matchAll(imports)].map(([statement, specifier]) =>
  ({names: maybe(statement.match(/\{([^}]*)}/)).map(([, names]) => namesIn(names)).orElse([]), specifier}));

export const siteImports = {filesIn, readBy};
