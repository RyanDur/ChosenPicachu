import {join} from 'node:path';
import {not} from '@ryandur/sand';
import {fileRule} from './fileRule.mjs';
import {importVisitor} from './importVisitor.mjs';
import {sitePaths} from './sitePaths.mjs';

export const noPageInComponent = fileRule('no component imports from a page', (file, report) =>
  not(file.startsWith('src/components/')) ? {} : importVisitor(file, path => path !== '' && sitePaths.inside(join(sitePaths.src, 'pages'), path), (node, specifier) =>
    report(node, `${file} is in src/components, which imports nothing from a page, and ${specifier} is one (.claude/rules/architecture.md)`)));
