import {join} from 'node:path';
import {importReads} from './importReads.mjs';
import {sitePaths} from './sitePaths.mjs';

/**
 * @param {string} file
 * @param {(path: string, specifier: string) => boolean} refused given an empty path for a package
 * @param {(node: any, specifier: string) => void} reached
 */
export const importVisitor = (file, refused, reached) => importReads.each((node, specifier) => {
  if (refused(sitePaths.namedBy(specifier, join(sitePaths.root, file)), specifier)) reached(node, specifier);
});
