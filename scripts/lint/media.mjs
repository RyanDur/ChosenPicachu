import {is, maybe, not} from '@ryandur/sand';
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
  ? [...(/^(media|container|import|custom-media)$/i.test(child.name) ? [child] : []), ...queriesIn(child)]
  : 'nodes' in child ? queriesIn(child) : []);

/**
 * @param {string} query
 * @returns {string}
 */
const spelledOut = query => query
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .replace(/ ?([<>]=?) ?/g, ' $1 ')
  .replace(/\( /g, '(')
  .replace(/ \)/g, ')')
  .replace(/ ?, ?/g, ', ');

/** @typedef {{name: string, query: string}} CustomMedia */

/**
 * @param {string} condition
 * @returns {(media: CustomMedia) => boolean}
 */
const isReadBy = condition => ({name}) => condition === `(${name.toLowerCase()})`;

/**
 * @param {string[][]} before
 * @param {string[][]} next
 * @returns {string[][]}
 */
const everyPairOf = (before, next) => before.flatMap(conditions => next.map(more => [...conditions, ...more]));

/**
 * @param {string} condition
 * @param {CustomMedia[]} customMedia
 * @returns {string[][]}
 */
const writtenOutFully = (condition, customMedia) => maybe(customMedia.find(isReadBy(condition)))
  .map(read => conditionsIn(read.query, customMedia.filter(other => other !== read)))
  .orElse([[condition]]);

/**
 * @param {string} list
 * @param {CustomMedia[]} customMedia
 * @returns {string[][]}
 */
const conditionsIn = (list, customMedia) => spelledOut(list).split(', ').flatMap(query => query.split(' and ')
  .map(condition => writtenOutFully(condition, customMedia))
  .reduce(everyPairOf, [[]]));

/**
 * @param {string} list
 * @param {CustomMedia[]} customMedia
 * @returns {string[]}
 */
const queriesStoodFor = (list, customMedia) => conditionsIn(list, customMedia)
  .map(conditions => [...new Set(conditions)].toSorted().join(' and '));

/**
 * @param {string[]} queries
 * @param {string[]} others
 * @returns {boolean}
 */
const holdsAll = (queries, others) => others.every(query => queries.includes(query));

/**
 * @param {string} list
 * @param {CustomMedia[]} customMedia
 * @returns {string[]}
 */
const namesWrittenOut = (list, customMedia) => {
  const written = spelledOut(list).split(', ')
    .map(query => ({isAName: customMedia.some(isReadBy(query)), stoodFor: queriesStoodFor(query, customMedia)}));
  const isWrittenOut = ({stoodFor}) => {
    const replaced = written.filter(query => holdsAll(stoodFor, query.stoodFor));
    return replaced.some(query => not(query.isAName)) && holdsAll(replaced.flatMap(query => query.stoodFor), stoodFor);
  };
  const writtenOut = customMedia
    .map(({name, query}) => ({name, stoodFor: queriesStoodFor(query, customMedia)}))
    .filter(isWrittenOut);
  const isPartOfAnother = ({stoodFor}) => writtenOut.some(other =>
    other.stoodFor.length > stoodFor.length && holdsAll(other.stoodFor, stoodFor));
  return writtenOut.filter(media => not(isPartOfAnother(media))).map(({name}) => name);
};

/**
 * @param {string} query
 * @returns {string[]}
 */
const parenthesizedGroupsIn = query => query.split('').reduce(({open, groups}, char, at) => char === '('
  ? {open: [...open, at], groups}
  : char === ')' && is(open.length)
    ? {open: open.slice(0, -1), groups: [...groups, query.slice(open.at(-1), at + 1)]}
    : {open, groups}, {open: [], groups: []}).groups;

const sizeWord = String.raw`(?:width|height|inline-size|block-size)\b`;
const namesASize = new RegExp(String.raw`^(?:min-|max-)?(?:device-)?${sizeWord}`);
const comparesASize = new RegExp(String.raw`[<>=]=? ?${sizeWord}`);

/**
 * @param {string} text
 * @returns {string}
 */
const withoutInnerGroups = text => /\([^()]*\)/.test(text) ? withoutInnerGroups(text.replace(/\([^()]*\)/g, '')) : text;

/**
 * @param {string} group
 * @returns {boolean}
 */
const isASizeFeature = group => {
  const ownWords = withoutInnerGroups(group.slice(1, -1));
  return namesASize.test(ownWords) || comparesASize.test(ownWords);
};

const namedBreakpointsName = 'chosen/named-breakpoints';
const namedBreakpointsMessages = stylelint.utils.ruleMessages(namedBreakpointsName, {
  /** @param {string} breakpoint */
  stray: breakpoint => `${breakpoint} is not a named breakpoint in spacing.css; name it there and add the name to breakpointNames in scripts/lint/media.mjs, or list it as this sheet's own breakpoint`,
  /** @param {string} breakpoint */
  unused: breakpoint => `${breakpoint} is listed as this sheet's own breakpoint, and the sheet no longer breaks at it; take it off the list`,
  /** @param {string} sheet */
  gone: sheet => `${sheet} has its own breakpoints listed, and no such sheet exists; take its entry off the list`,
  /** @param {string} name */
  undefinedBreakpoint: name => `${name} is a named breakpoint this rule holds the sheets to, and spacing.css no longer defines it in whole px`,
  /** @param {string} feature */
  unreadable: feature => `${feature} is written in a way this rule can't read; write the breakpoint as (width <= N) or (height <= N)`,
  noBreakpoints: () => 'spacing.css can\'t be found, so no breakpoint can be checked',
  /** @param {string} name */
  undefinedCustomMedia: name => `${name} is not a custom media spacing.css defines; define it there with @custom-media`,
  /** @param {string} name */
  writtenOut: name => `this query writes out ${name}, which spacing.css defines; write (${name}) in its place`,
  /** @param {string} name */
  definedElsewhere: name => `${name} is defined outside spacing.css; define a custom media only in spacing.css`
});

const breakpointNames = ['--no-gutters', '--nav-in-a-row', '--search-under-the-title', '--room-to-stand-open',
  '--phone-held-upright', '--phone-on-its-side'];
const namedBreakpoint = new RegExp(String.raw`(?<![\w-])(${breakpointNames.join('|')}):\s*(\d+)px`, 'g');
const comments = /\/\*[\s\S]*?\*\//g;
const length = String.raw`([\d.]+(?:px|rem|ch|em))`;
const breakpointSource = String.raw`\((?:width|height) [<>]=? ${length}\)|\(${length} [<>]=? (?:width|height)(?: [<>]=? ${length})?\)`;
const queriedBreakpoint = new RegExp(breakpointSource, 'g');
const aReadableBreakpoint = new RegExp(String.raw`^(?:${breakpointSource})$`);
const summedBreakpoint = /^\((?:width|height) [<>]=? calc\(([\d.]+)px \+ ([\d.]+)rem\)\)$/;
const customMediaDefinition = /@custom-media\s+(--[\w-]+)\s+([^;]+);/gi;
const customMediaRead = /\(\s*(--[\w-]+)\s*\)/g;

/**
 * @param {string} measure
 * @returns {string}
 */
const asBreakpoint = measure => measure.endsWith('rem') ? `${Math.round(parseFloat(measure) * 10)}px` : measure;

/**
 * A media query, an import's included, reads rem at the initial 16px, not the root's 10px, so its rem can't be read.
 * A container query reads it at the root's, so there a calc() of one px and one rem length is read as their sum.
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const readableIn = ({name}) => feature => not(/\.\d{2,}rem\b/.test(feature)) && (/^container$/i.test(name)
  ? aReadableBreakpoint.test(feature) || summedBreakpoint.test(feature)
  : aReadableBreakpoint.test(feature) && not(/\drem\b/.test(feature)));

/**
 * @param {string} feature
 * @returns {string[]}
 */
const writtenLengthsIn = feature => [...feature.matchAll(queriedBreakpoint)]
  .flatMap(([, ...lengths]) => lengths.filter(found => is(found)).map(asBreakpoint));

/**
 * @param {string} feature
 * @returns {string[]}
 */
const lengthsIn = feature => maybe(feature.match(summedBreakpoint))
  .map(([, px, rem]) => [`${Math.round(parseFloat(px) + parseFloat(rem) * 10)}px`])
  .orElse(writtenLengthsIn(feature));

const importedSheet = /^\s*(?:url\([^)]*\)|"[^"]*"|'[^']*')/i;
const importConditions = /(?:layer|supports)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|\blayer\b/gi;

/**
 * @param {import('postcss').AtRule} query
 * @returns {string}
 */
const mediaListOf = ({name, params}) => /^import$/i.test(name)
  ? params.replace(importedSheet, '').replace(importConditions, '').trim()
  : /^custom-media$/i.test(name) ? params.replace(/^\s*--[\w-]+/, '').trim() : params;

/**
 * @param {import('postcss').AtRule} query
 * @returns {string[]}
 */
const sizeFeaturesIn = query => parenthesizedGroupsIn(spelledOut(mediaListOf(query))).filter(isASizeFeature);

/**
 * @param {import('postcss').AtRule} query
 * @returns {string[]}
 */
const breakpointsIn = query => sizeFeaturesIn(query).filter(readableIn(query)).flatMap(lengthsIn);

/** @type {import('stylelint').Rule} */
const namedBreakpointsRule = (primary, {
  breakpointsFrom = join(theSite, 'styles', 'spacing.css'),
  own = {}
} = {}) => (root, result) => {
  if (primary !== true) return;
  if (not(existsSync(breakpointsFrom))) {
    stylelint.utils.report({
      ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.noBreakpoints()
    });
    return;
  }
  const spacing = readFileSync(breakpointsFrom, 'utf8').replace(comments, '');
  const defined = [...spacing.matchAll(namedBreakpoint)];
  const customMedia = [...spacing.matchAll(customMediaDefinition)]
    .map(([, name, query]) => ({name, query: query.trim()}));
  const named = defined.map(([, , px]) => `${px}px`);
  const sheet = relative(theRepo, root.source?.input.file ?? '');
  const ownBreakpoints = own[sheet] ?? [];
  const queries = queriesIn(root);
  queries.forEach(query => sizeFeaturesIn(query).filter(feature => not(readableIn(query)(feature)))
    .map(namedBreakpointsMessages.unreadable)
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  queries.forEach(query => breakpointsIn(query)
    .filter(found => not(named.includes(found)) && not(ownBreakpoints.includes(found)))
    .map(namedBreakpointsMessages.stray)
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  const mediaQueries = queries.filter(({name}) => /^(media|import)$/i.test(name));
  if (sheet !== relative(theRepo, breakpointsFrom)) {
    queries.filter(({name}) => /^custom-media$/i.test(name)).forEach(definition => stylelint.utils.report({
      ruleName: namedBreakpointsName, result, node: definition,
      message: namedBreakpointsMessages.definedElsewhere(definition.params.trim().split(/\s/)[0])
    }));
  }
  mediaQueries.forEach(query => [...mediaListOf(query).matchAll(customMediaRead)].map(([, name]) => name)
    .filter(name => not(customMedia.some(media => media.name === name)))
    .map(namedBreakpointsMessages.undefinedCustomMedia)
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  mediaQueries.forEach(query => namesWrittenOut(mediaListOf(query), customMedia)
    .map(namedBreakpointsMessages.writtenOut)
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

export const namedBreakpointsPlugin = stylelint.createPlugin(namedBreakpointsName, namedBreakpointsRule);
export const breakpointsHeld = {names: breakpointNames, sheet: join(theSite, 'styles', 'spacing.css')};
