import {not} from '@ryandur/sand';
import {readFileSync} from 'node:fs';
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

const phoneQueryName = 'chosen/phone-query';
const phoneQueryMessages = stylelint.utils.ruleMessages(phoneQueryName, {
  /** @param {string} copy @param {string} written */
  stale: (copy, written) => `"${copy}" copies the phone query by hand, and phoneQuery.ts says "${written}"`
});

const wholeShape = /\(width <= \d+px\), \(width <= \d+px\) and \(height <= \d+px\)/g;
const sidewaysShape = /\(width <= \d+px\) and \(height <= \d+px\)/g;
const notAPhoneShape = /\(width > \d+px\), \(width > \d+px\) and \(height > \d+px\)/g;
const written = /phoneQuery = '(?<whole>\(width <= (?<upright>\d+px)\), (?<sideways>\(width <= (?<wide>\d+px)\) and \(height <= (?<low>\d+px)\)))'/;

/**
 * @param {string} file
 * @returns {{shape: RegExp, as: string}[]}
 */
const copiesOf = file => {
  const {whole = '', upright = '', sideways = '', wide = '', low = ''} = written.exec(readFileSync(file, 'utf8'))?.groups ?? {};
  return [
    {shape: wholeShape, as: whole},
    {shape: sidewaysShape, as: sideways},
    {shape: notAPhoneShape, as: `(width > ${wide}), (width > ${upright}) and (height > ${low})`}
  ];
};

/** @type {import('stylelint').Rule} */
const phoneQueryRule = (primary, {queryIn = join(theSite, 'page', 'phoneQuery.ts')} = {}) => (root, result) => {
  if (primary !== true) return;
  const copies = copiesOf(queryIn);
  queriesIn(root).filter(({name}) => name === 'media').forEach(media => {
    const query = media.params.replace(/\s+/g, ' ');
    const outsideWholeCopies = query.replace(wholeShape, '');
    copies.flatMap(({shape, as}) => [...(shape === sidewaysShape ? outsideWholeCopies : query).matchAll(shape)]
      .map(([copy]) => copy)
      .filter(copy => copy !== as)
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
  unused: line => `${line} is listed as this sheet's own line, and the sheet no longer breaks at it; take it off the list`
});

const namedLine = /(?:--no-gutters|--nav-in-a-row|--search-under-the-title|--room-to-stand-open|--phone-held-upright|--phone-on-its-side):\s*(\d+)px/g;
const queriedLine = /\((?:width|height) [<>]=? ([\d.]+(?:px|rem|ch|em))\)|\(([\d.]+(?:px|rem|ch|em)) [<>]=? (?:width|height)\)/g;

/**
 * @param {string} length
 * @returns {string}
 */
const asLine = length => length.endsWith('rem') ? `${Math.round(parseFloat(length) * 10)}px` : length;

/**
 * @param {string} query
 * @returns {string[]}
 */
const linesIn = query => [...query.matchAll(queriedLine)].map(([, after, before]) => asLine(after ?? before));

/** @type {import('stylelint').Rule} */
const namedLinesRule = (primary, {linesFrom = join(theSite, 'styles', 'spacing.css'), own = {}} = {}) => (root, result) => {
  if (primary !== true) return;
  const named = [...readFileSync(linesFrom, 'utf8').matchAll(namedLine)].map(([, px]) => `${px}px`);
  const sheet = relative(theRepo, root.source?.input.file ?? '');
  const ownLines = own[sheet] ?? [];
  const queries = queriesIn(root);
  queries.forEach(query => linesIn(query.params)
    .filter(line => not(named.includes(line)) && not(ownLines.includes(line)))
    .map(namedLinesMessages.stray)
    .forEach(message => stylelint.utils.report({ruleName: namedLinesName, result, node: query, message})));
  const broken = queries.flatMap(({params}) => linesIn(params));
  ownLines.filter(line => not(broken.includes(line))).forEach(line =>
    stylelint.utils.report({ruleName: namedLinesName, result, node: root, message: namedLinesMessages.unused(line)}));
};
namedLinesRule.ruleName = namedLinesName;
namedLinesRule.messages = namedLinesMessages;

export const phoneQuery = stylelint.createPlugin(phoneQueryName, phoneQueryRule);
export const namedLines = stylelint.createPlugin(namedLinesName, namedLinesRule);
