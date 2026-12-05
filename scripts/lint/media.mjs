import {is, not} from '@ryandur/sand';
import {existsSync, readFileSync} from 'node:fs';
import {join, relative} from 'node:path';

import stylelint from 'stylelint';

const theSite = join(import.meta.dirname, '..', '..', 'src');
const theRepo = join(theSite, '..');

/**
 * @param {import('postcss').Container} container
 * @returns {import('postcss').AtRule[]}
 */
const queriesIn = container => (container.nodes ?? []).flatMap(node => node.type === 'atrule'
  ? [...(/^(media|container)$/.test(node.name) ? [node] : []), ...queriesIn(node)]
  : 'nodes' in node ? queriesIn(node) : []);

/**
 * @param {string} query
 * @returns {string}
 */
const spelledOut = query => query
  .toLowerCase()
  .replace(/\)\s*and\s*\(/g, ') and (')
  .replace(/\s+/g, ' ')
  .replace(/ ?([<>]=?) ?/g, ' $1 ')
  .replace(/ ?, ?/g, ', ')
  .replace(/\( /g, '(')
  .replace(/ \)/g, ')');

const phoneQueryName = 'chosen/phone-query';
const phoneQueryMessages = stylelint.utils.ruleMessages(phoneQueryName, {
  /** @param {string} copy @param {string} inPhoneQuery */
  stale: (copy, inPhoneQuery) => `"${copy}" copies the phone query by hand, and phoneQuery.ts says "${inPhoneQuery}"`,
  unread: () => 'phoneQuery.ts holds no phoneQuery written as \'(width <= Npx), (width <= Npx) and (height <= Npx)\', or can\'t be found, so no copy can be checked'
});

const wholeShape = /\(width <= \d+px\), \(width <= \d+px\) and \(height <= \d+px\)/g;
const sidewaysShape = /\(width <= \d+px\) and \(height <= \d+px\)/g;
const notAPhoneShape = /\(width > \d+px\), \(width > \d+px\) and \(height > \d+px\)/g;
const notAPhoneRangeShape = /\(width > \d+px\), \(\d+px < width <= \d+px\) and \(height > \d+px\)/g;
const sidewaysTabletShape = /\(\d+px < width <= \d+px\) and \(height > \d+px\)/g;
const written = /phoneQuery = '(?<whole>\(width <= (?<upright>\d+px)\), (?<sideways>\(width <= (?<wide>\d+px)\) and \(height <= (?<low>\d+px)\)))'/;

/**
 * @param {Record<string, string>} parts
 * @returns {{shape: RegExp, as: string}[]}
 */
const copiesOf = ({whole, upright, sideways, wide, low}) => [
  {shape: wholeShape, as: whole},
  {shape: sidewaysShape, as: sideways},
  {shape: notAPhoneShape, as: `(width > ${wide}), (width > ${upright}) and (height > ${low})`},
  {shape: notAPhoneRangeShape, as: `(width > ${wide}), (${upright} < width <= ${wide}) and (height > ${low})`},
  {shape: sidewaysTabletShape, as: `(${upright} < width <= ${wide}) and (height > ${low})`}
];

/**
 * @param {Record<string, string>} parts
 * @returns {(copy: string) => boolean}
 */
const breaksAtTheWideLine = ({wide}) => copy => copy.includes(`width <= ${wide})`);

/** @type {import('stylelint').Rule} */
const phoneQueryRule = (primary, {queryIn = join(theSite, 'page', 'phoneQuery.ts')} = {}) => (root, result) => {
  if (primary !== true) return;
  const parts = existsSync(queryIn) ? written.exec(readFileSync(queryIn, 'utf8'))?.groups : undefined;
  if (not(parts)) {
    stylelint.utils.report({ruleName: phoneQueryName, result, node: root, message: phoneQueryMessages.unread()});
    return;
  }
  const copies = copiesOf(parts);
  queriesIn(root).filter(({name}) => name === 'media').forEach(media => {
    const query = spelledOut(media.params);
    const outsideWholeCopies = query.replace(wholeShape, '').replace(notAPhoneRangeShape, '');
    const partial = [sidewaysShape, sidewaysTabletShape];
    copies.flatMap(({shape, as}) => [...(partial.includes(shape) ? outsideWholeCopies : query).matchAll(shape)]
      .map(([copy]) => copy)
      .filter(copy => copy !== as && (not(partial.includes(shape)) || breaksAtTheWideLine(parts)(copy)))
      .map(copy => phoneQueryMessages.stale(copy, as)))
      .forEach(message => stylelint.utils.report({ruleName: phoneQueryName, result, node: media, message}));
  });
};
phoneQueryRule.ruleName = phoneQueryName;
phoneQueryRule.messages = phoneQueryMessages;

const namedLinesName = 'chosen/named-lines';
const namedLinesMessages = stylelint.utils.ruleMessages(namedLinesName, {
  /** @param {string} line */
  stray: line => `${line} is not a named line in spacing.css; name it there, or list it as this sheet's own line`,
  /** @param {string} line */
  unused: line => `${line} is listed as this sheet's own line, and the sheet no longer breaks at it; take it off the list`,
  /** @param {string} sheet */
  gone: sheet => `${sheet} has its own lines listed, and no such sheet exists; take its entry off the list`,
  /** @param {string} name */
  undefinedLine: name => `${name} is a named line this rule holds the sheets to, and spacing.css no longer defines it in whole px`,
  /** @param {string} unreadable */
  form: unreadable => `${unreadable} is written in a form this rule can't read; write the line as (width <= N) or (height <= N)`,
  noLines: () => 'spacing.css can\'t be found, so no line can be checked'
});

const namedLineNames = ['--no-gutters', '--nav-in-a-row', '--search-under-the-title', '--room-to-stand-open',
  '--phone-held-upright', '--phone-on-its-side'];
const namedLine = new RegExp(String.raw`(${namedLineNames.join('|')}):\s*(\d+)px`, 'g');
const remInAMedia = /\([^)]*\d(?:\.\d+)?rem[^)]*\)/g;
const sizeFeature = /\([^()]*(?:width|height|inline-size|block-size)[^()]*\)/g;
const length = String.raw`([\d.]+(?:px|rem|ch|em))`;
const line = String.raw`\((?:width|height) [<>]=? ${length}\)|\(${length} [<>]=? (?:width|height)(?: [<>]=? ${length})?\)`;
const queriedLine = new RegExp(line, 'g');
const aReadableLine = new RegExp(String.raw`^(?:${line})$`);

/**
 * @param {string} measure
 * @returns {string}
 */
const asLine = measure => measure.endsWith('rem') ? `${Math.round(parseFloat(measure) * 10)}px` : measure;

/**
 * A media query's rem is refused as unreadable, so it's never counted as a line.
 * @param {import('postcss').AtRule} query
 * @returns {string[]}
 */
const linesIn = ({name, params}) => [...spelledOut(params).matchAll(queriedLine)]
  .flatMap(([, ...lengths]) => lengths.filter(found => is(found))
    .filter(found => name !== 'media' || not(found.endsWith('rem'))).map(asLine));

/** @type {import('stylelint').Rule} */
const namedLinesRule = (primary, {linesFrom = join(theSite, 'styles', 'spacing.css'), own = {}} = {}) => (root, result) => {
  if (primary !== true) return;
  if (not(existsSync(linesFrom))) {
    stylelint.utils.report({ruleName: namedLinesName, result, node: root, message: namedLinesMessages.noLines()});
    return;
  }
  const defined = [...readFileSync(linesFrom, 'utf8').matchAll(namedLine)];
  const named = defined.map(([, , px]) => `${px}px`);
  const sheet = relative(theRepo, root.source?.input.file ?? '');
  const ownLines = own[sheet] ?? [];
  const queries = queriesIn(root);
  queries.forEach(query => [
    ...[...spelledOut(query.params).matchAll(sizeFeature)].filter(([feature]) => not(aReadableLine.test(feature))),
    ...query.name === 'media' ? spelledOut(query.params).matchAll(remInAMedia) : []]
    .map(([form]) => namedLinesMessages.form(form))
    .forEach(message => stylelint.utils.report({ruleName: namedLinesName, result, node: query, message})));
  queries.forEach(query => linesIn(query)
    .filter(line => not(named.includes(line)) && not(ownLines.includes(line)))
    .map(namedLinesMessages.stray)
    .forEach(message => stylelint.utils.report({ruleName: namedLinesName, result, node: query, message})));
  const broken = queries.flatMap(linesIn);
  ownLines.filter(line => not(broken.includes(line))).forEach(line =>
    stylelint.utils.report({ruleName: namedLinesName, result, node: root, message: namedLinesMessages.unused(line)}));
  if (sheet === relative(theRepo, linesFrom)) {
    Object.keys(own).filter(listed => not(existsSync(join(theRepo, listed)))).forEach(listed =>
      stylelint.utils.report({ruleName: namedLinesName, result, node: root, message: namedLinesMessages.gone(listed)}));
    namedLineNames.filter(name => not(defined.some(([, found]) => found === name))).forEach(name =>
      stylelint.utils.report({
        ruleName: namedLinesName, result, node: root, message: namedLinesMessages.undefinedLine(name)
      }));
  }
};
namedLinesRule.ruleName = namedLinesName;
namedLinesRule.messages = namedLinesMessages;

export const phoneQuery = stylelint.createPlugin(phoneQueryName, phoneQueryRule);
export const namedLines = stylelint.createPlugin(namedLinesName, namedLinesRule);
export const linesHeld = {names: namedLineNames};
