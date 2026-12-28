import {not} from '@ryandur/sand';
import {readdirSync, readFileSync} from 'node:fs';
import {basename, join} from 'node:path';
import stylelint from 'stylelint';

const name = 'chosen/sheet-imported';
const importers = /\.(css|ts|tsx|html)$/;
// a drawing made at build time names its sheet in a record: sheet: 'src/…'
const loads = new RegExp([
  /(?:@?import\s+(?:[\w\s{},*]+\sfrom\s+)?|href=|sheet: )/,
  /["']([^"']+\.css(?:\?(?!sample|path)[^"']*)?)["']/
].map(({source}) => source).join(''), 'g');
const theSite = join(import.meta.dirname, '..', '..', 'src');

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
  if (entry.isDirectory()) return filesIn(join(folder, entry.name));
  return importers.test(entry.name) ? [join(folder, entry.name)] : [];
});

/**
 * @param {string} file
 * @returns {string[]} the names of the sheets it loads; one imported as ?sample or ?path is only printed or named
 */
const sheetsLoadedBy = file => [...readFileSync(file, 'utf8').matchAll(loads)]
  .map(([, address]) => basename(address.replace(/\?.*$/, '')));

/** @type {import('stylelint').Rule} */
const rule = (primary, {importedIn = theSite} = {}) => (root, result) => {
  const file = root.source?.input.file;
  if (primary !== true || typeof file !== 'string') return;
  const sheet = basename(file);
  if (not(new Set(filesIn(importedIn).flatMap(sheetsLoadedBy)).has(sheet))) {
    stylelint.utils.report({ruleName: name, result, node: root, message: messages.dropped(sheet)});
  }
};

rule.ruleName = name;
rule.messages = messages;

export const sheetImported = stylelint.createPlugin(name, rule);
