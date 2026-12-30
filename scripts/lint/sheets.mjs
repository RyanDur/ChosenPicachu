import {not} from '@ryandur/sand';
import {readdirSync, readFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import stylelint from 'stylelint';

const name = 'chosen/sheet-imported';
const importers = /\.(css|ts|tsx|html)$/;
// a drawing made at build time names its sheet in a record: sheet: 'src/…'
const loads = new RegExp([
  /(?:@?import\s+(?:[\w\s{},*]+\sfrom\s+)?|@import\s+url\(|import\(|href=|sheet: )/,
  /["']([^"']+\.css(?:\?(?!sample|path)[^"']*)?)["']/
].map(({source}) => source).join(''), 'g');
const testFolders = /^__test/;
const comments = /^\s*(?:\/\/.*$|\/\*[\s\S]*?\*\/)/gm;
const siteRoot = join(import.meta.dirname, '..', '..', 'src');

const messages = stylelint.utils.ruleMessages(name, {
  /** @param {string} sheet */
  dropped: sheet => `nothing in src imports ${sheet}, so no page draws its rules; `
    + 'import it beside the markup that wears its classes, or delete it'
});

/**
 * @param {string} folder
 * @returns {string[]}
 */
const filesIn = folder => readdirSync(folder, {withFileTypes: true}).flatMap(entry => {
  if (entry.isDirectory()) return testFolders.test(entry.name) ? [] : filesIn(join(folder, entry.name));
  return importers.test(entry.name) ? [join(folder, entry.name)] : [];
});

/**
 * @param {string} address by an alias (@pages/…), from the project's root (src/…) or from the file that names it
 * @param {string} file
 * @param {string} site
 * @returns {string}
 */
const sheetAt = (address, file, site) => {
  if (address.startsWith('@')) return join(site, address.slice(1));
  if (address.startsWith('src/')) return join(site, address.slice('src/'.length));
  return join(dirname(file), address);
};

/**
 * @param {string} site
 * @returns {(file: string) => string[]} the sheets it loads, leaving out one only printed (?sample) or named (?path)
 */
const sheetsLoadedIn = site => file => [...readFileSync(file, 'utf8').replace(comments, '').matchAll(loads)]
  .map(([, address]) => sheetAt(address.replace(/\?.*$/, ''), file, site));

/** @type {import('stylelint').Rule} */
const rule = (primary, {importedIn = siteRoot} = {}) => (root, result) => {
  const file = root.source?.input.file;
  if (primary !== true || typeof file !== 'string') return;
  if (not(new Set(filesIn(importedIn).flatMap(sheetsLoadedIn(importedIn))).has(file))) {
    stylelint.utils.report({ruleName: name, result, node: root, message: messages.dropped(basename(file))});
  }
};

rule.ruleName = name;
rule.messages = messages;

export const sheetImported = stylelint.createPlugin(name, rule);

const named = 'chosen/sheet-name';
const pascalCase = /^[A-Z][A-Za-z0-9]*\.css$/;

const nameMessages = stylelint.utils.ruleMessages(named, {
  /** @param {string} sheet */
  broken: sheet => `${sheet} is not in PascalCase; name it for the component that wears it, `
    + 'or for what it holds where several do (.claude/rules/styles.md)'
});

/** @type {import('stylelint').Rule} */
const nameRule = primary => (root, result) => {
  const file = root.source?.input.file;
  if (primary !== true || typeof file !== 'string') return;
  if (not(pascalCase.test(basename(file)))) {
    stylelint.utils.report({ruleName: named, result, node: root, message: nameMessages.broken(basename(file))});
  }
};

nameRule.ruleName = named;
nameRule.messages = nameMessages;

export const sheetName = stylelint.createPlugin(named, nameRule);
