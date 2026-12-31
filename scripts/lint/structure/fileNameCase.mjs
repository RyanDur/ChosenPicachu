import {existsSync, readdirSync} from 'node:fs';
import {basename, dirname} from 'node:path';
import {has, maybe, not, nothing} from '@ryandur/sand';
import {declarations} from './declarations.mjs';
import {sitePaths} from './sitePaths.mjs';

const codeFile = /\.(ts|tsx|mjs|cjs|js)$/;

const routerFilePattern = /^src\/(pages\/.+\/(route|tab)\.tsx|root\.tsx|entry\.[^/]+)$/;

/**
 * @param {any} program
 * @return {boolean}
 */
const exportsComponent = program => {
  const exports = program.body.filter(({type}) => type === 'ExportNamedDeclaration');
  const names = exports.flatMap(({specifiers}) => specifiers).map(({local}) => local.name);
  const exportedByName = program.body.flatMap(declarations.listedIn).filter(({id}) => names.includes(id?.name));
  const exportedWhereMade = exports.map(({declaration}) => declaration).filter(has).flatMap(declarations.listedIn);
  return [...exportedByName, ...exportedWhereMade].some(declarations.isComponent);
};

/**
 * @param {string} file
 * @param {any} program
 * @return {{shape: RegExp, why: string}}
 */
const nameWanted = (file, program) => {
  if (sitePaths.isTestPlace(file) || file.startsWith('e2e/'))
    return {shape: /^[A-Za-z][A-Za-z0-9]*$/, why: 'is a test or its support, so its name has no dash'};
  return file.endsWith('.tsx') && exportsComponent(program)
    ? {shape: /^[A-Z][A-Za-z0-9]*$/, why: 'exports a component, so its file is PascalCase'}
    : {shape: /^[a-z][A-Za-z0-9]*$/, why: 'exports no component, a function or a value typed FC, so its file is camelCase'};
};

/**
 * macOS takes two names that differ only by case for one file, and an import without its extension reads either.
 * @param {string} file
 * @return {import('@ryandur/sand').Maybe<string>}
 */
const twinOf = file => {
  const stem = basename(file).replace(codeFile, '');
  const beside = readdirSync(dirname(file)).filter(name => codeFile.test(name));
  // on macOS a path in the wrong case exists too, so the name has to be the one on disk
  return beside.includes(basename(file)) ? maybe(beside.find(name => name.replace(codeFile, '') !== stem &&
    name.replace(codeFile, '').toLowerCase() === stem.toLowerCase())) : nothing();
};

export const fileNameCase = {
  meta: {
    type: 'problem',
    docs: {description: 'a component has a PascalCase file, and every other module a camelCase one'},
    schema: [],
    messages: {
      broken: '{{name}} {{why}} (.claude/rules/modules.md)',
      twin: '{{name}} differs from {{twin}} only by case, and macOS takes them for one file'
    }
  },
  create: context => {
    const file = sitePaths.fromRoot(context.filename);
    if (file.endsWith('.d.ts') || sitePaths.isIndex(file) || routerFilePattern.test(file)) return {};
    const [name] = file.split('/').at(-1).split('.');
    return {Program: program => {
      const {shape, why} = nameWanted(file, program);
      if (not(shape.test(name))) context.report({node: program, messageId: 'broken', data: {name, why}});
      if (existsSync(context.filename)) twinOf(context.filename)
        .map(twin => context.report({node: program, messageId: 'twin', data: {name: basename(file), twin}}));
    }};
  }
};
