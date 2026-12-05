import {is, not} from '@ryandur/sand';
import {existsSync, readFileSync} from 'node:fs';
import {join, relative} from 'node:path';

import stylelint from 'stylelint';

const theSite = join(import.meta.dirname, '..', '..', 'src');
const theRepo = join(theSite, '..');

/**
 * @param {import('postcss').Container} sheetPart
 * @returns {import('postcss').AtRule[]}
 */
const queriesIn = sheetPart => (sheetPart.nodes ?? []).flatMap(child => child.type === 'atrule'
  ? [...(/^(media|container)$/.test(child.name) ? [child] : []), ...queriesIn(child)]
  : 'nodes' in child ? queriesIn(child) : []);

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
 * @returns {{shape: RegExp, phoneQuerySays: string}[]}
 */
const copiesOf = ({whole, upright, sideways, wide, low}) => [
  {shape: wholeShape, phoneQuerySays: whole},
  {shape: sidewaysShape, phoneQuerySays: sideways},
  {shape: notAPhoneShape, phoneQuerySays: `(width > ${wide}), (width > ${upright}) and (height > ${low})`},
  {shape: notAPhoneRangeShape, phoneQuerySays: `(width > ${wide}), (${upright} < width <= ${wide}) and (height > ${low})`},
  {shape: sidewaysTabletShape, phoneQuerySays: `(${upright} < width <= ${wide}) and (height > ${low})`}
];

/**
 * @param {Record<string, string>} parts
 * @returns {(copy: string) => boolean}
 */
const breaksAtTheWideBreakpoint = ({wide}) => copy => copy.includes(`width <= ${wide})`);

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
    const counts = shape => copy => not(partial.includes(shape)) || breaksAtTheWideBreakpoint(parts)(copy);
    const searched = shape => partial.includes(shape) ? outsideWholeCopies : query;
    copies.flatMap(({shape, phoneQuerySays}) => [...searched(shape).matchAll(shape)]
      .map(([copy]) => copy)
      .filter(copy => copy !== phoneQuerySays && counts(shape)(copy))
      .map(copy => phoneQueryMessages.stale(copy, phoneQuerySays)))
      .forEach(message => stylelint.utils.report({ruleName: phoneQueryName, result, node: media, message}));
  });
};
phoneQueryRule.ruleName = phoneQueryName;
phoneQueryRule.messages = phoneQueryMessages;

const namedBreakpointsName = 'chosen/named-breakpoints';
const namedBreakpointsMessages = stylelint.utils.ruleMessages(namedBreakpointsName, {
  /** @param {string} breakpoint */
  stray: breakpoint => `${breakpoint} is not a named breakpoint in spacing.css; name it there, or list it as this sheet's own breakpoint`,
  /** @param {string} breakpoint */
  unused: breakpoint => `${breakpoint} is listed as this sheet's own breakpoint, and the sheet no longer breaks at it; take it off the list`,
  /** @param {string} sheet */
  gone: sheet => `${sheet} has its own breakpoints listed, and no such sheet exists; take its entry off the list`,
  /** @param {string} name */
  undefinedBreakpoint: name => `${name} is a named breakpoint this rule holds the sheets to, and spacing.css no longer defines it in whole px`,
  /** @param {string} written */
  unreadable: written => `${written} is written in a way this rule can't read; write the breakpoint as (width <= N) or (height <= N)`,
  noBreakpoints: () => 'spacing.css can\'t be found, so no breakpoint can be checked'
});

const breakpointNames = ['--no-gutters', '--nav-in-a-row', '--search-under-the-title', '--room-to-stand-open',
  '--phone-held-upright', '--phone-on-its-side'];
const namedBreakpoint = new RegExp(String.raw`(${breakpointNames.join('|')}):\s*(\d+)px`, 'g');
const remInAMedia = /\([^)]*\d(?:\.\d+)?rem[^)]*\)/g;
const sizeFeature = /\([^()]*(?:width|height|inline-size|block-size)[^()]*\)/g;
const sizeByFunction = /\([^()]*(?:width|height|inline-size|block-size)[^()]*\([^()]*\)[^()]*\)/g;
const length = String.raw`([\d.]+(?:px|rem|ch|em))`;
const breakpoint = String.raw`\((?:width|height) [<>]=? ${length}\)|\(${length} [<>]=? (?:width|height)(?: [<>]=? ${length})?\)`;
const queriedBreakpoint = new RegExp(breakpoint, 'g');
const aReadableBreakpoint = new RegExp(String.raw`^(?:${breakpoint})$`);

/**
 * @param {string} measure
 * @returns {string}
 */
const asBreakpoint = measure => measure.endsWith('rem') ? `${Math.round(parseFloat(measure) * 10)}px` : measure;

/**
 * A media query reads rem at the initial 16px, not the root's 10px, so its rem is refused and never counted.
 * @param {import('postcss').AtRule} query
 * @returns {string[]}
 */
const breakpointsIn = ({name, params}) => [...spelledOut(params).matchAll(queriedBreakpoint)]
  .flatMap(([, ...lengths]) => lengths.filter(found => is(found))
    .filter(found => name !== 'media' || not(found.endsWith('rem'))).map(asBreakpoint));

/** @type {import('stylelint').Rule} */
const namedBreakpointsRule = (primary, {breakpointsFrom = join(theSite, 'styles', 'spacing.css'), own = {}} = {}) => (root, result) => {
  if (primary !== true) return;
  if (not(existsSync(breakpointsFrom))) {
    stylelint.utils.report({
      ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.noBreakpoints()
    });
    return;
  }
  const defined = [...readFileSync(breakpointsFrom, 'utf8').matchAll(namedBreakpoint)];
  const named = defined.map(([, , px]) => `${px}px`);
  const sheet = relative(theRepo, root.source?.input.file ?? '');
  const ownBreakpoints = own[sheet] ?? [];
  const queries = queriesIn(root);
  queries.forEach(query => [
    ...[...spelledOut(query.params).matchAll(sizeFeature)]
      .filter(([feature]) => not(aReadableBreakpoint.test(feature))),
    ...spelledOut(query.params).matchAll(sizeByFunction),
    ...query.name === 'media' ? spelledOut(query.params).matchAll(remInAMedia) : []]
    .map(([written]) => namedBreakpointsMessages.unreadable(written))
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  queries.forEach(query => breakpointsIn(query)
    .filter(found => not(named.includes(found)) && not(ownBreakpoints.includes(found)))
    .map(namedBreakpointsMessages.stray)
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  const broken = queries.flatMap(breakpointsIn);
  ownBreakpoints.filter(listed => not(broken.includes(listed))).forEach(listed =>
    stylelint.utils.report({
      ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.unused(listed)
    }));
  if (sheet === relative(theRepo, breakpointsFrom)) {
    Object.keys(own).filter(listed => not(existsSync(join(theRepo, listed)))).forEach(listed =>
      stylelint.utils.report({
        ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.gone(listed)
      }));
    breakpointNames.filter(name => not(defined.some(([, found]) => found === name))).forEach(name =>
      stylelint.utils.report({
        ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.undefinedBreakpoint(name)
      }));
  }
};
namedBreakpointsRule.ruleName = namedBreakpointsName;
namedBreakpointsRule.messages = namedBreakpointsMessages;

export const phoneQueryCopiesPlugin = stylelint.createPlugin(phoneQueryName, phoneQueryRule);
export const namedBreakpointsPlugin = stylelint.createPlugin(namedBreakpointsName, namedBreakpointsRule);
export const breakpointsHeld = {names: breakpointNames, sheet: join(theSite, 'styles', 'spacing.css')};
