import {maybe, not} from '@ryandur/sand';
import {dirname, join} from 'node:path';
import {sheetFiles} from './sheetFiles.mjs';

/**
 * @param {string} src
 * @param {ReturnType<typeof import('./sheetClassesOver.mjs').sheetClassesOver>} sheetClasses
 */
export const nearbyClassesOver = (src, sheetClasses) => {
  /** @param {string} directory */
  const framedSheetsIn = directory => sheetFiles.namesIn(directory)
    .filter(name => /\.tsx?$/.test(name))
    .map(name => sheetFiles.textOf(join(directory, name)))
    .flatMap(text => [...text.matchAll(/import\s+\w+\s+from\s+'([^']+\.css)\?frame'/g)].map(([, specifier]) =>
      specifier.startsWith('@components/')
        ? join(src, 'components', specifier.slice('@components/'.length))
        : join(directory, specifier)));

  /** @param {string} text */
  const drawnSheetsIn = text =>
    [...text.matchAll(/sheet: 'src\/([^']+\.css)'/g)].map(([, address]) => join(src, address));

  /**
   * @param {string} directory
   * @returns {string[]}
   */
  const homesOf = directory =>
    directory === src || not(directory.startsWith(src)) ? [src] : [directory, ...homesOf(dirname(directory))];

  /**
   * @param {string} file
   * @param {string} text
   * @returns {Set<string>} the classes a sheet near the file reads, the shared ones included
   */
  return (file, text) => {
    const {shared, bySheet} = sheetClasses();
    const page = file.includes('.html/') ? file.slice(0, file.indexOf('.html/') + '.html'.length) : file;
    const directory = dirname(page);
    const isAbove = home => directory === home || directory.startsWith(`${home}/`);
    const sheetsAbove = [...bySheet.keys()].filter(sheet => isAbove(dirname(sheet)));
    const sheets = [...sheetsAbove, ...homesOf(directory).flatMap(framedSheetsIn), ...drawnSheetsIn(text)];
    return new Set([...shared, ...sheets.flatMap(sheet => [...maybe(bySheet.get(sheet)).orElse(new Set())])]);
  };
};
