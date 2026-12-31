import {maybe, not} from '@ryandur/sand';
import {sheetQueries} from './sheetQueries.mjs';

/** @typedef {{name: string, query: string}} CustomMedia */

const customMediaDefinition = /@custom-media\s+(--[\w-]+)\s+([^;]+);/gi;

const customMediaRead = /\(\s*(--[\w-]+)\s*\)/g;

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
 * @param {CustomMedia[]} defined
 * @returns {string[][]}
 */
const writtenOutFully = (condition, defined) => maybe(defined.find(isReadBy(condition)))
  .map(read => conditionsIn(read.query, defined.filter(other => other !== read)))
  .orElse([[condition]]);

/**
 * @param {string} list
 * @param {CustomMedia[]} defined
 * @returns {string[][]}
 */
const conditionsIn = (list, defined) => sheetQueries.spelledOut(list).split(', ').flatMap(query => query.split(' and ')
  .map(condition => writtenOutFully(condition, defined))
  .reduce(everyPairOf, [[]]));

/**
 * @param {string} list
 * @param {CustomMedia[]} defined
 * @returns {string[]}
 */
const queriesStoodFor = (list, defined) => conditionsIn(list, defined)
  .map(conditions => [...new Set(conditions)].toSorted().join(' and '));

/**
 * @param {string[]} queries
 * @param {string[]} others
 * @returns {boolean}
 */
const holdsAll = (queries, others) => others.every(query => queries.includes(query));

/**
 * @param {string} list
 * @param {CustomMedia[]} defined
 * @returns {string[]}
 */
const namesWrittenOut = (list, defined) => {
  const written = sheetQueries.spelledOut(list).split(', ')
    .map(query => ({
      isCustomMediaName: defined.some(isReadBy(query)), stoodFor: queriesStoodFor(query, defined)
    }));
  const isWrittenOut = ({stoodFor}) => {
    const replaced = written.filter(query => holdsAll(stoodFor, query.stoodFor));
    return replaced.some(query => not(query.isCustomMediaName))
      && holdsAll(replaced.flatMap(query => query.stoodFor), stoodFor);
  };
  const writtenOut = defined
    .map(({name, query}) => ({name, stoodFor: queriesStoodFor(query, defined)}))
    .filter(isWrittenOut);
  const isPartOfAnother = ({stoodFor}) => writtenOut.some(other =>
    other.stoodFor.length > stoodFor.length && holdsAll(other.stoodFor, stoodFor));
  return writtenOut.filter(media => not(isPartOfAnother(media))).map(({name}) => name);
};

/**
 * @param {string} spacing
 * @returns {CustomMedia[]}
 */
const definedIn = spacing => [...spacing.matchAll(customMediaDefinition)]
  .map(([, name, query]) => ({name, query: query.trim()}));

/**
 * @param {string} list
 * @returns {string[]}
 */
const namesReadIn = list => [...list.matchAll(customMediaRead)].map(([, name]) => name);

export const customMedia = {definedIn, namesReadIn, namesWrittenOut};
