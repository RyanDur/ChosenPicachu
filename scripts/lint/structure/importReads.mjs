/**
 * @param {(node: any, specifier: string) => void} reached
 * @returns {Record<string, (node: any) => void>} a visitor for each import and each export from another file
 */
const each = reached => ({
  'ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression': node => {
    if (typeof node.source?.value === 'string') reached(node, node.source.value);
  }
});

export const importReads = {each};
