import {dirname, join} from 'node:path';
import {has, not} from '@ryandur/sand';
import {wantedExportsOver} from './wantedExportsOver.mjs';
import {fileRule} from './fileRule.mjs';
import {sitePaths} from './sitePaths.mjs';

const wantedExports = wantedExportsOver([sitePaths.src, join(sitePaths.root, 'backend')]);

/** @param {any} statement */
const exportsSomething = statement =>
  statement.type === 'ExportAllDeclaration' ||
  statement.type === 'ExportNamedDeclaration' && (has(statement.declaration) || statement.specifiers.length > 0);

export const indexTopLevel = fileRule('an index exports what code outside its directory imports, only that, and from its own top level', (file, report) => {
  if (not(sitePaths.isIndex(file))) return {};
  const at = join(sitePaths.root, file);
  const directory = dirname(at);
  /** @param {any} node */
  const fromTopLevel = node => {
    if (not(has(node.source))) return true;
    const target = sitePaths.resolved(node.source.value, at);
    return has(target.file) && dirname(target.file) === directory;
  };
  return {
    Program: program => {
      if (not(program.body.some(exportsSomething)))
        report(program, `${file} exports nothing, and a directory nothing outside imports has no index (.claude/rules/architecture.md)`);
    },
    'ExportNamedDeclaration, ExportAllDeclaration': node => {
      if (not(fromTopLevel(node))) {
        report(node, `an index exports only from its own directory's top level, not from ${node.source.value}`);
      } else if (node.type === 'ExportAllDeclaration') {
        report(node, 'an index names what it exports, so a reader sees what leaves the directory');
      } else {
        const needed = wantedExports(directory);
        node.specifiers.filter(specifier => specifier.exportKind !== 'type' && not(needed.has(specifier.exported.name)))
          .forEach(specifier => report(specifier, `nothing outside ${sitePaths.fromRoot(directory)} imports ${specifier.exported.name}, so its index does not export it`));
      }
    }
  };
});
