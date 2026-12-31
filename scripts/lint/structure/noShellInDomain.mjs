import {join} from 'node:path';
import {not} from '@ryandur/sand';
import {fileRule} from './fileRule.mjs';
import {importVisitor} from './importVisitor.mjs';
import {sitePaths} from './sitePaths.mjs';

const domainPathPattern = /^src\/components\/[a-z][^/]*\//;

const domainImportRoots = ['components', 'transport'].map(place => join(sitePaths.src, place));
const siteTestSupport = join(sitePaths.src, '__test_support');
const routerPackagePattern = /^@?react-router(\/|$)/;

/**
 * @param {string} file
 * @return {(path: string, specifier: string) => boolean}
 */
const isRefusedInDomain = file => (path, specifier) => path === ''
  ? routerPackagePattern.test(specifier)
  : sitePaths.inside(sitePaths.src, path)
    && not(domainImportRoots.some(place => sitePaths.inside(place, path)))
    && not(sitePaths.isTestPlace(file) && sitePaths.inside(siteTestSupport, path));

export const noShellInDomain = fileRule('a domain imports nothing of the site but its components and its transport, and never the router', (file, report) =>
  not(domainPathPattern.test(file)) ? {} : importVisitor(file, isRefusedInDomain(file), (node, specifier) =>
    report(node, `${file} is in a domain, which imports only from src/components and src/transport, and packages other than the router, and takes the rest, ${specifier} here, from the page that uses it (.claude/rules/architecture.md)`)));
