import {has, is, maybe, not} from '@ryandur/sand';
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
  /**
   * @param {string} breakpoint
   * @param {string} inPx
   */
  emInAContainer: (breakpoint, inPx) => `${breakpoint} is named for a media query, where em is the reader's text size; `
    + `a container query reads em at the container's own text size, so write it in px or rem, as ${inPx}`,
  /** @param {string} breakpoint */
  stray: breakpoint => `${breakpoint} is not a named breakpoint in spacing.css; name it there and add the name to widthNames, heightNames or heightInLinesNames in scripts/lint/media.mjs, or list it as this sheet's own breakpoint`,
  /** @param {string} breakpoint */
  unused: breakpoint => `${breakpoint} is listed as this sheet's own breakpoint, and the sheet no longer breaks at it; take it off the list`,
  /** @param {string} sheet */
  gone: sheet => `${sheet} has its own breakpoints listed, and no such sheet exists; take its entry off the list`,
  /**
   * @param {string} name
   * @param {string} unit
   */
  undefinedBreakpoint: (name, unit) => `${name} is a named breakpoint this rule holds the sheets to, and spacing.css no longer defines it in ${unit}`,
  /** @param {string} feature */
  unreadable: feature => `${feature} is written in a way this rule can't read; write the breakpoint as (width <= N) or (height <= N)`,
  /**
   * @param {string} feature
   * @param {string} inEm
   */
  widthInPx: (feature, inEm) => `${feature} is in px, so a reader's larger text never moves it; write ${inEm}`,
  /**
   * @param {string} feature
   * @param {string} inEm
   * @param {string[]} listedInEm
   */
  ownWidthInPx: (feature, inEm, listedInEm) => `${feature} is in px, so a reader's larger text never moves it; write ${inEm}, `
    + `and list it as ${listedInEm.join(' and ')} in stylelint.config.cjs`,
  /** @param {string} feature */
  widthInCh: feature =>
    `${feature} is in ch, which changes with the font where em follows only the reader's text size; write it in em`,
  /**
   * @param {string} feature
   * @param {string} unit
   * @param {string} inPx
   */
  heightInTextSize: (feature, unit, inPx) =>
    `${feature} is in ${unit}, so a reader's larger text makes a tall window count as short; write ${inPx}`,
  noBreakpoints: () => 'spacing.css can\'t be found, so no breakpoint can be checked',
  /** @param {string} name */
  undefinedCustomMedia: name => `${name} is not a custom media spacing.css defines; define it there with @custom-media`,
  /** @param {string} name */
  writtenOut: name => `this query writes out ${name}, which spacing.css defines; write (${name}) in its place`,
  /** @param {string} name */
  definedElsewhere: name => `${name} is defined outside spacing.css; define a custom media only in spacing.css`
});

const widthNames = ['--no-gutters', '--nav-in-a-row', '--search-under-the-title', '--parts-beside-the-page', '--room-for-a-few-words',
  '--room-beside-the-board', '--phone-held-upright'];
const heightNames = ['--room-to-stand-open', '--phone-on-its-side'];
// how many of the reader's lines the window holds, so the only height in em
const heightInLinesNames = ['--room-for-a-few-lines'];
const breakpointNames = [...widthNames, ...heightNames, ...heightInLinesNames];

/**
 * @param {string[]} names
 * @param {string} unit
 * @returns {(spacing: string) => Breakpoint[]}
 */
const namedIn = (names, unit) => spacing =>
  [...spacing.matchAll(new RegExp(String.raw`(?<![\w-])(${names.join('|')}):\s*([\d.]+${unit})\b`, 'g'))]
    .map(([, name, measure]) => ({name, measure}));

const widthsNamedIn = namedIn(widthNames, 'em');
const heightsNamedIn = namedIn(heightNames, 'px');
const heightsInLinesNamedIn = namedIn(heightInLinesNames, 'em');
const comments = /\/\*[\s\S]*?\*\//g;
const length = String.raw`([\d.]+(?:px|rem|ch|em))`;
const breakpointSource = String.raw`\((?:width|height) [<>]=? ${length}\)|\(${length} [<>]=? (?:width|height)(?: [<>]=? ${length})?\)`;
const queriedBreakpoint = new RegExp(breakpointSource, 'g');
const aReadableBreakpoint = new RegExp(String.raw`^(?:${breakpointSource})$`);
const summedBreakpoint = /^\((?:width|height) [<>]=? calc\(([\d.]+)px \+ ([\d.]+)rem\)\)$/;
const summedMediaWidth = /^\(width [<>]=? calc\(([\d.]+)px \+ ([\d.]+)em\)\)$/;
const customMediaDefinition = /@custom-media\s+(--[\w-]+)\s+([^;]+);/gi;
const customMediaRead = /\(\s*(--[\w-]+)\s*\)/g;

// a media query's em is the text size the reader set in the browser, which is 16px until they change it
const pxInAnEm = 16;
const lengthInPx = /([\d.]+)px\b/g;
const lengthInEm = /([\d.]+)em\b/g;
const lengthInTextSize = /[\d.]+(em|ch)\b/;

/**
 * @param {string} feature
 * @returns {string}
 */
const unitOf = feature => maybe(feature.match(lengthInTextSize)).map(([, unit]) => unit).orElse('');

/**
 * @param {string} text
 * @returns {string}
 */
const pxAsEm = text => text.replace(lengthInPx, (_, px) => `${px / pxInAnEm}em`);

/**
 * @param {string} text
 * @returns {string}
 */
const emAsPx = text => text.replace(lengthInEm, (_, em) => `${em * pxInAnEm}px`);

/**
 * @param {string} measure
 * @returns {string}
 */
const asBreakpoint = measure => measure.endsWith('rem') ? `${Math.round(parseFloat(measure) * 10)}px` : measure;

/**
 * @param {import('postcss').AtRule} query
 * @returns {boolean}
 */
const asksAContainer = ({name}) => /^container$/i.test(name);

/**
 * A media query, an import's included, reads rem at the initial 16px, not the root's 10px, so its rem can't be read.
 * A container query reads it at the root's, so there a calc() of one px and one rem length is read as their sum.
 * A media query may add px to a width in em, for what doesn't grow with the reader's text, such as a drawing.
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const readableIn = query => feature => not(/\.\d{2,}rem\b/.test(feature)) && (asksAContainer(query)
  ? aReadableBreakpoint.test(feature) || summedBreakpoint.test(feature)
  : summedMediaWidth.test(feature) || aReadableBreakpoint.test(feature) && not(/\drem\b/.test(feature)));

/**
 * @param {string} feature
 * @returns {boolean}
 */
const asksTheHeight = feature => /\bheight\b/.test(feature);

/**
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const isAWidthInPx = query => feature => not(asksAContainer(query)) && readableIn(query)(feature)
  && not(asksTheHeight(feature)) && not(summedMediaWidth.test(feature)) && is(feature.match(lengthInPx));

/**
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const isAWidthInCh = query => feature => not(asksAContainer(query)) && readableIn(query)(feature)
  && not(asksTheHeight(feature)) && /[\d.]ch\b/.test(feature);

/**
 * @param {string} feature
 * @returns {string[]}
 */
const measuresIn = feature => maybe(feature.match(summedBreakpoint))
  .map(([, px, rem]) => [`${Math.round(parseFloat(px) + parseFloat(rem) * 10)}px`])
  .or(() => maybe(feature.match(summedMediaWidth)).map(([, px, em]) => [`${px}px + ${em}em`]))
  .orElse([...feature.matchAll(queriedBreakpoint)]
    .flatMap(([, ...lengths]) => lengths.filter(found => is(found)).map(asBreakpoint)));

/** @typedef {{name: string, measure: string}} Breakpoint */

/**
 * @param {Breakpoint[]} inLines
 * @returns {(length: string) => boolean}
 */
const isNamedInLines = inLines => length => inLines.some(({measure}) => measure === length);

/**
 * @param {string} feature
 * @param {Breakpoint[]} inLines
 * @returns {string[]}
 */
const strayInTextSize = (feature, inLines) => measuresIn(feature)
  .filter(found => lengthInTextSize.test(found) && not(isNamedInLines(inLines)(found)));

/**
 * @param {string} text
 * @param {Breakpoint[]} inLines
 * @returns {string}
 */
const heightAsPx = (text, inLines) => text.replace(lengthInEm,
  found => isNamedInLines(inLines)(found) ? found : emAsPx(found));

/**
 * @param {import('postcss').AtRule} query
 * @param {Breakpoint[]} inLines
 * @returns {(feature: string) => boolean}
 */
const isAHeightInTextSize = (query, inLines) => feature => not(asksAContainer(query)) && readableIn(query)(feature)
  && asksTheHeight(feature) && has(strayInTextSize(feature, inLines));

/**
 * @param {import('postcss').AtRule} query
 * @param {Breakpoint[]} inLines
 * @returns {(feature: string) => string}
 */
const inItsNamedUnit = (query, inLines) => feature => isAWidthInPx(query)(feature) ? pxAsEm(feature)
  : isAHeightInTextSize(query, inLines)(feature) ? heightAsPx(feature, inLines) : feature;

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
 * @param {Breakpoint[]} inLines
 * @returns {string[]}
 */
const breakpointFeaturesIn = (query, inLines) => sizeFeaturesIn(query).filter(readableIn(query))
  .filter(feature => not(isAWidthInCh(query)(feature) || isAHeightInTextSize(query, inLines)(feature)))
  .map(feature => isAWidthInPx(query)(feature) ? pxAsEm(feature) : feature);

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
  const widths = widthsNamedIn(spacing);
  const inLines = heightsInLinesNamedIn(spacing);
  const heights = [...heightsNamedIn(spacing), ...inLines];
  const customMedia = [...spacing.matchAll(customMediaDefinition)]
    .map(([, name, query]) => ({name, query: query.trim()}));
  const namedFor = (query, feature) => (asksTheHeight(feature) ? heights : widths)
    .map(({measure}) => asksAContainer(query) ? emAsPx(measure) : measure);
  const sheet = relative(theRepo, root.source?.input.file ?? '');
  /** @type {string[]} */
  const ownBreakpoints = own[sheet] ?? [];
  const queries = queriesIn(root);
  queries.forEach(query => sizeFeaturesIn(query).filter(feature => not(readableIn(query)(feature)))
    .map(namedBreakpointsMessages.unreadable)
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  queries.forEach(query => sizeFeaturesIn(query).filter(isAWidthInPx(query))
    .map(feature => {
      const listedInPx = measuresIn(feature).filter(found => ownBreakpoints.includes(found));
      return has(listedInPx)
        ? namedBreakpointsMessages.ownWidthInPx(feature, pxAsEm(feature), listedInPx.map(pxAsEm))
        : namedBreakpointsMessages.widthInPx(feature, pxAsEm(feature));
    })
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  queries.forEach(query => sizeFeaturesIn(query).filter(isAWidthInCh(query))
    .map(namedBreakpointsMessages.widthInCh)
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  queries.forEach(query => sizeFeaturesIn(query).filter(isAHeightInTextSize(query, inLines))
    .map(feature => ({feature, unit: unitOf(strayInTextSize(feature, inLines).join(' '))}))
    .map(({feature, unit}) => namedBreakpointsMessages.heightInTextSize(feature, unit,
      unit === 'em' ? heightAsPx(feature, inLines) : 'it in px'))
    .forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: query, message})));
  /**
   * @param {import('postcss').AtRule} query
   * @param {string} feature
   * @param {string} found
   * @returns {boolean}
   */
  const namedForAMediaQuery = (query, feature, found) => asksAContainer(query) && found.endsWith('em')
    && (asksTheHeight(feature) ? heights : widths).some(({measure}) => measure === found);
  queries.forEach(query => breakpointFeaturesIn(query, inLines)
    .flatMap(feature => measuresIn(feature).filter(found =>
      not(namedFor(query, feature).includes(found)) && not(ownBreakpoints.includes(found))
      && not(ownBreakpoints.includes(emAsPx(found))))
      .map(found => namedForAMediaQuery(query, feature, found)
        ? namedBreakpointsMessages.emInAContainer(found, emAsPx(found))
        : namedBreakpointsMessages.stray(found)))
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
  const broken = queries.flatMap(query => sizeFeaturesIn(query).filter(readableIn(query))
    .flatMap(feature => [feature, inItsNamedUnit(query, inLines)(feature)]).flatMap(measuresIn));
  ownBreakpoints.filter(listed => not(broken.includes(listed))).forEach(listed =>
    stylelint.utils.report({
      ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.unused(listed)
    }));
  if (sheet === relative(theRepo, breakpointsFrom)) {
    Object.keys(own).filter(listed => not(existsSync(join(theRepo, listed)))).forEach(listed =>
      stylelint.utils.report({
        ruleName: namedBreakpointsName, result, node: root, message: namedBreakpointsMessages.gone(listed)
      }));
    const isMissingFrom = defined => name => not(defined.some(found => found.name === name));
    [
      ...widthNames.filter(isMissingFrom(widths)).map(name => namedBreakpointsMessages.undefinedBreakpoint(name, 'em')),
      ...heightNames.filter(isMissingFrom(heights)).map(name => namedBreakpointsMessages.undefinedBreakpoint(name, 'px')),
      ...heightInLinesNames.filter(isMissingFrom(inLines)).map(name => namedBreakpointsMessages.undefinedBreakpoint(name, 'em'))
    ].forEach(message => stylelint.utils.report({ruleName: namedBreakpointsName, result, node: root, message}));
  }
};
namedBreakpointsRule.ruleName = namedBreakpointsName;
namedBreakpointsRule.messages = namedBreakpointsMessages;

export const namedBreakpointsPlugin = stylelint.createPlugin(namedBreakpointsName, namedBreakpointsRule);
export const breakpointsHeld = {names: breakpointNames, sheet: join(theSite, 'styles', 'spacing.css')};
