import {empty, not} from '@ryandur/sand';
import {texts} from './texts.mjs';

const isMemberCall = callee => callee.type === 'MemberExpression' && not(callee.computed);

/**
 * @param {any} callee
 * @returns {boolean} whether it joins classes, as classes.of('card', 'lifted') does
 */
const ofClasses = callee => isMemberCall(callee) && callee.object.type === 'Identifier'
  && callee.object.name === 'classes' && callee.property.name === 'of';

/**
 * @param {any} callee
 * @returns {boolean} whether it joins an array, as [card, 'lifted'].join(' ') does
 */
const ofArray = callee => isMemberCall(callee) && callee.property.name === 'join';

/**
 * @param {readonly any[]} given what join is called with
 * @returns {string} what it puts between two pieces, taken for a space where the lint cannot read it
 */
const separatorIn = ([separator]) => {
  if (empty(separator)) return ',';
  return texts.holds(separator) ? separator.value : ' ';
};

const keepsApart = given => /\s/.test(separatorIn(given));

export const joins = {ofClasses, ofArray, separatorIn, keepsApart};
