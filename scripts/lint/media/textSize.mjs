import {maybe} from '@ryandur/sand';

// a media query's em is the text size the reader set in the browser, which is 16px until they change it
const pxPerEm = 16;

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
const pxAsEm = text => text.replace(lengthInPx, (_, px) => `${px / pxPerEm}em`);

/**
 * @param {string} text
 * @returns {string}
 */
const emAsPx = text => text.replace(lengthInEm, (_, em) => `${em * pxPerEm}px`);

/**
 * @param {string} feature
 * @returns {boolean}
 */
const isInPx = feature => feature.search(lengthInPx) >= 0;

/**
 * @param {string} measure
 * @returns {boolean}
 */
const scales = measure => lengthInTextSize.test(measure);

export const textSize = {unitOf, pxAsEm, emAsPx, isInPx, scales};
