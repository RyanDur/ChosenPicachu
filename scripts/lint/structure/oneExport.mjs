import {has} from '@ryandur/sand';
import {fileRule} from './fileRule.mjs';
import {sitePaths} from './sitePaths.mjs';

const typeDeclarations = new Set(['TSTypeAliasDeclaration', 'TSInterfaceDeclaration', 'TSDeclareFunction']);

/** @param {any} node */
const valuesExportedBy = node => {
  if (node.type !== 'ExportNamedDeclaration') return node.type === 'ExportDefaultDeclaration' || node.type === 'ExportAllDeclaration' ? 1 : 0;
  if (node.exportKind === 'type') return 0;
  if (has(node.declaration)) {
    if (typeDeclarations.has(node.declaration.type)) return 0;
    return node.declaration.type === 'VariableDeclaration' ? node.declaration.declarations.length : 1;
  }
  return node.specifiers.filter(specifier => specifier.exportKind !== 'type').length;
};

export const oneExport = fileRule('a file exports one module or one component, and its types', (file, report) => {
  if (sitePaths.isIndex(file) || sitePaths.routeModules.has(file)) return {};
  let count = 0;
  return {
    'ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration': node => {
      const values = valuesExportedBy(node);
      count += values;
      if (count > 1 && values > 0) report(node, 'a file exports one module or one component, and this is a second (.claude/rules/modules.md)');
    }
  };
});
