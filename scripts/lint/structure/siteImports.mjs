import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {maybe, not} from '@ryandur/sand';

/**
 * @param {string} directory
 * @return {string[]}
 */
const filesIn = directory => readdirSync(directory, {withFileTypes: true}).flatMap(entry =>
  entry.isDirectory() ? filesIn(join(directory, entry.name))
    : /\.tsx?$/.test(entry.name) && not(entry.name.endsWith('.d.ts')) ? [join(directory, entry.name)] : []);

/** @param {string} names */
const namesIn = names => names.split(',')
  .map(name => name.replace(/^\s*type\s+/, '').split(/\s+as\s+/)[0].trim())
  .filter(name => name !== '');

const imports = /(?:\b(?:import|export)\s+(?:[^'"`;]*?\sfrom\s+)?|\bimport\()'([^']+)'/g;

/**
 * @param {string} file
 * @return {{names: string[], specifier: string}[]} the names are those in braces
 */
const readBy = file => [...readFileSync(file, 'utf8').matchAll(imports)].map(([statement, specifier]) =>
  ({names: maybe(statement.match(/\{([^}]*)}/)).map(([, names]) => namesIn(names)).orElse([]), specifier}));

export const siteImports = {filesIn, readBy};
