import {join} from 'node:path';

/** @typedef {{name: string, measure: string}} Breakpoint */

const widthNames = ['--no-gutters', '--nav-in-a-row', '--search-under-the-title', '--parts-beside-the-page', '--room-for-a-few-words',
  '--room-beside-the-board', '--phone-held-upright'];

const heightNames = ['--room-to-stand-open', '--phone-on-its-side'];

// how many of the reader's lines the window holds, so the only height in em
const heightInLinesNames = ['--room-for-a-few-lines'];

/**
 * @param {string[]} names
 * @param {string} unit
 * @returns {(spacing: string) => Breakpoint[]}
 */
const namedIn = (names, unit) => spacing =>
  [...spacing.matchAll(new RegExp(String.raw`(?<![\w-])(${names.join('|')}):\s*([\d.]+${unit})\b`, 'g'))]
    .map(([, name, measure]) => ({name, measure}));

const widthsIn = namedIn(widthNames, 'em');
const heightsInLinesIn = namedIn(heightInLinesNames, 'em');
const heightsInPxIn = namedIn(heightNames, 'px');

export const breakpointNames = {widths: widthNames, heights: heightNames, heightsInLines: heightInLinesNames,
  widthsIn, heightsInPxIn, heightsInLinesIn};

export const breakpointsHeld = {
  names: [...widthNames, ...heightNames, ...heightInLinesNames],
  sheet: join(import.meta.dirname, '..', '..', '..', 'src', 'styles', 'spacing.css')
};
