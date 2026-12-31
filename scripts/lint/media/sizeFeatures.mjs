import {is} from '@ryandur/sand';
import {sheetQueries} from './sheetQueries.mjs';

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

const sizeNamePattern = new RegExp(String.raw`^(?:min-|max-)?(?:device-)?${sizeWord}`);

const sizeComparisonPattern = new RegExp(String.raw`[<>=]=? ?${sizeWord}`);

/**
 * @param {string} text
 * @returns {string}
 */
const withoutInnerGroups = text => /\([^()]*\)/.test(text) ? withoutInnerGroups(text.replace(/\([^()]*\)/g, '')) : text;

/**
 * @param {string} group
 * @returns {boolean}
 */
const isSizeFeature = group => {
  const ownWords = withoutInnerGroups(group.slice(1, -1));
  return sizeNamePattern.test(ownWords) || sizeComparisonPattern.test(ownWords);
};

/**
 * @param {import('postcss').AtRule} query
 * @returns {string[]}
 */
const sizeFeaturesIn = query =>
  parenthesizedGroupsIn(sheetQueries.spelledOut(sheetQueries.mediaListOf(query))).filter(isSizeFeature);

export const sizeFeatures = {within: sizeFeaturesIn};
