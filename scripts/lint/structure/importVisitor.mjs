import {join} from 'node:path';
import {sitePaths} from './sitePaths.mjs';

/**
 * @param {string} file
 * @param {(path: string, specifier: string) => boolean} refused given an empty path for a package
 * @param {(node: any, specifier: string) => void} reached
 */
export const importVisitor = (file, refused, reached) => {
  const at = join(sitePaths.root, file);
  /** @param {any} node */
  const reach = node => {
    if (typeof node.source?.value !== 'string') return;
    const path = sitePaths.pathNamedBy(node.source.value, at);
    if (refused(path, node.source.value)) reached(node, node.source.value);
  };
  return {'ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression': reach};
};
