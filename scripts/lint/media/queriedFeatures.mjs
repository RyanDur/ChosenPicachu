import {has, is, maybe, not} from '@ryandur/sand';
import {textSize} from './textSize.mjs';

/** @typedef {import('./breakpointNames.mjs').Breakpoint} Breakpoint */

//g;
const length = String.raw`([\d.]+(?:px|rem|ch|em))`;

const lengthInEm = /[\d.]+em\b/g;

const breakpointSource = String.raw`\((?:width|height) [<>]=? ${length}\)|\(${length} [<>]=? (?:width|height)(?: [<>]=? ${length})?\)`;

const queriedBreakpoint = new RegExp(breakpointSource, 'g');

const breakpointPattern = new RegExp(String.raw`^(?:${breakpointSource})$`);

const summedBreakpoint = /^\((?:width|height) [<>]=? calc\(([\d.]+)px \+ ([\d.]+)rem\)\)$/;

const summedMediaWidth = /^\(width [<>]=? calc\(([\d.]+)px \+ ([\d.]+)em\)\)$/;

/**
 * @param {string} measure
 * @returns {string}
 */
const asBreakpoint = measure => measure.endsWith('rem') ? `${Math.round(parseFloat(measure) * 10)}px` : measure;

/**
 * @param {import('postcss').AtRule} query
 * @returns {boolean}
 */
const asksContainer = ({name}) => /^container$/i.test(name);

/**
 * A media query, an import's included, reads rem at the initial 16px, not the root's 10px, so its rem can't be read.
 * A container query reads it at the root's, so there a calc() of one px and one rem length is read as their sum.
 * A media query may add px to a width in em, for what doesn't grow with the reader's text, such as a drawing.
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const readableIn = query => feature => not(/\.\d{2,}rem\b/.test(feature)) && (asksContainer(query)
  ? breakpointPattern.test(feature) || summedBreakpoint.test(feature)
  : summedMediaWidth.test(feature) || breakpointPattern.test(feature) && not(/\drem\b/.test(feature)));

/**
 * @param {string} feature
 * @returns {boolean}
 */
const asksHeight = feature => /\bheight\b/.test(feature);

/**
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const isWidthInPx = query => feature => not(asksContainer(query)) && readableIn(query)(feature)
  && not(asksHeight(feature)) && not(summedMediaWidth.test(feature)) && textSize.isInPx(feature);

/**
 * @param {import('postcss').AtRule} query
 * @returns {(feature: string) => boolean}
 */
const isWidthInCh = query => feature => not(asksContainer(query)) && readableIn(query)(feature)
  && not(asksHeight(feature)) && /[\d.]ch\b/.test(feature);

/**
 * @param {string} feature
 * @returns {string[]}
 */
const measuresIn = feature => maybe(feature.match(summedBreakpoint))
  .map(([, px, rem]) => [`${Math.round(parseFloat(px) + parseFloat(rem) * 10)}px`])
  .or(() => maybe(feature.match(summedMediaWidth)).map(([, px, em]) => [`${px}px + ${em}em`]))
  .orElse([...feature.matchAll(queriedBreakpoint)]
    .flatMap(([, ...lengths]) => lengths.filter(found => is(found)).map(asBreakpoint)));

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
  .filter(found => textSize.scales(found) && not(isNamedInLines(inLines)(found)));

/**
 * @param {string} text
 * @param {Breakpoint[]} inLines
 * @returns {string}
 */
const heightAsPx = (text, inLines) => text.replace(lengthInEm,
  found => isNamedInLines(inLines)(found) ? found : textSize.emAsPx(found));

/**
 * @param {import('postcss').AtRule} query
 * @param {Breakpoint[]} inLines
 * @returns {(feature: string) => boolean}
 */
const isHeightInTextSize = (query, inLines) => feature => not(asksContainer(query)) && readableIn(query)(feature)
  && asksHeight(feature) && has(strayInTextSize(feature, inLines));

/**
 * @param {import('postcss').AtRule} query
 * @param {Breakpoint[]} inLines
 * @returns {(feature: string) => string}
 */
const inItsNamedUnit = (query, inLines) => feature => isWidthInPx(query)(feature) ? textSize.pxAsEm(feature)
  : isHeightInTextSize(query, inLines)(feature) ? heightAsPx(feature, inLines) : feature;

export const queriedFeatures = {
  asksContainer, asksHeight, readableIn, isWidthInPx, isWidthInCh, isHeightInTextSize,
  measuresIn, strayInTextSize, heightAsPx, inItsNamedUnit
};
