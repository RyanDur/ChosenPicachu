import {readFileSync, readdirSync} from 'node:fs';
import {basename, dirname, join, relative} from 'node:path';
import {has, maybe, not} from '@ryandur/sand';
import {sheetClassesOver} from '../classes/index.mjs';
import {diskFiles} from '../diskFiles.mjs';
import {importReads} from './importReads.mjs';
import {importTableOver} from './importTableOver.mjs';
import {siteImports} from './siteImports.mjs';
import {sitePaths} from './sitePaths.mjs';

/** @param {string} file */
const nameOf = file => basename(file).replace(/\.\w+$/, '');
/** @param {string} file */
const isComponent = file => /^[A-Z]\w*\.tsx$/.test(basename(file));
/** @param {string} file */
const isSheet = file => file.endsWith('.css');
/** @param {string} file */
const beside = file => readdirSync(dirname(file)).map(name => join(dirname(file), name));

/** @param {string} component */
const hasDirectory = component =>
  basename(dirname(component)).toLowerCase() === nameOf(component).toLowerCase() ||
  beside(component).filter(isComponent).every(file => file === component);

/** @type {(file: string, component: string) => boolean} */
const isAtHome = (file, component) => hasDirectory(component) && sitePaths.inside(dirname(component), file);

/** @type {(file: string) => boolean} */
const isContextHook = file => /^use[A-Z]/.test(nameOf(file)) &&
  siteImports.readBy(file).some(({specifier}) => /^\.\/\w+Context$/.test(specifier));

/** @type {(file: string) => string[]} */
const quotedIn = file => [...readFileSync(file, 'utf8').matchAll(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g)]
  .flatMap(([quoted]) => maybe(quoted.match(/[\w-]+/g)).orElse([]));

/**
 * @param {string} src
 * @param {string[]} readToo directories outside src whose imports count
 */
export const ownDirectoryOver = (src, readToo = []) => {
  const sheetClasses = sheetClassesOver(src);

  /** @param {string} file */
  const readsOf = file => siteImports.readBy(file).map(({specifier}) =>
    ({file, target: sitePaths.resolved(specifier.replace(/\?frame$/, ''), file).file}));

  const reads = importTableOver([src, ...readToo], files => Map.groupBy(
    files.filter(file => not(sitePaths.isTestPlace(sitePaths.fromRoot(file)))).flatMap(readsOf), ({target}) => target));
  /** @param {string} target */
  const readersOf = target => maybe(reads().get(target)).orElse([]).map(({file}) => file);

  /** @type {(sheet: string, component: string) => boolean} */
  const isWornByOthers = (sheet, component) => {
    const {shared, bySheet} = sheetClasses();
    const isOther = file => isComponent(file) && file !== component && not(isAtHome(file, component));
    return isSheet(sheet) && siteImports.filesIn(diskFiles.foldersUnder(dirname(sheet)))
      .filter(isOther).flatMap(quotedIn).some(name => bySheet.get(sheet).has(name) && not(shared.has(name)));
  };

  /** @type {(file: string, component: string) => boolean} */
  const isOnlyFor = (file, component) =>
    not(isComponent(file)) && readersOf(file).every(reader => reader === component);

  /** @type {(file: string, component: string) => boolean} */
  const isPageSheet = (file, component) => isSheet(file) && dirname(file) === dirname(component) &&
    readersOf(component).some(reader => basename(reader) === 'route.tsx');

  /** @type {(file: string, component: string) => boolean} */
  const mayStay = (file, component) => isAtHome(file, component) ||
    isPageSheet(file, component) || isContextHook(file) || isWornByOthers(file, component);

  return {
    meta: {
      type: 'problem', schema: [],
      docs: {description: 'a style sheet, hook or helper only one component uses sits in that component’s directory'},
      messages: {broken: 'only {{name}} uses {{specifier}}; {{home}} (.claude/rules/architecture.md)'}
    },
    create: ({filename, report}) => isComponent(filename) ? importReads.each((node, specifier) => {
      const {file} = sitePaths.resolved(specifier, filename);
      if (not(has(file)) || not(isOnlyFor(file, filename)) || mayStay(file, filename)) return;
      const name = nameOf(filename);
      report({node, messageId: 'broken', data: {name, specifier, home: hasDirectory(filename)
        ? `it belongs beside ${name}, in ${relative(sitePaths.root, dirname(filename))}`
        : 'the two belong in a directory of their own, with whatever else only it uses'}});
    }) : {}
  };
};
