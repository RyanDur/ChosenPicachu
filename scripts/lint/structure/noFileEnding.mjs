import {fileRule} from './fileRule.mjs';
import {importVisitor} from './importVisitor.mjs';

const loadedByNode = 'src/pages/Practice/drawings/';

const scriptEndingPattern = /\.[cm]?[jt]sx?$/;

export const noFileEnding = fileRule('an import names a file without its ending', (file, report) =>
  file.startsWith(loadedByNode) ? {} : importVisitor(file,
    (path, specifier) => path !== '' && scriptEndingPattern.test(specifier),
    (node, specifier) => report(node,
      `${specifier} names its file's ending, and an import of code leaves it out everywhere but in ${loadedByNode} (.claude/rules/modules.md)`)));
