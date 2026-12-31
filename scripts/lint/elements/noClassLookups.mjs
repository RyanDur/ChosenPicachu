import {memberReads} from './memberReads.mjs';
import {writtenSelector} from './writtenSelector.mjs';

const selectorCalls = new Set(['querySelector', 'querySelectorAll', 'closest', 'matches']);
const quoted = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g;
const bracketed = /\[[^\]]*]/g;

/**
 * @param {string} selector
 * @returns {boolean}
 */
const namesClass = selector => {
  const unquoted = selector.replace(quoted, '""').replace(/\\\\/g, '_');
  return /\[\s*class\s*(?:[~|^$*]?=|])/i.test(unquoted)
    || /(?<!\\)\.(?:-?[A-Za-z_\u0080-\uFFFF]|--|\\)/.test(unquoted.replace(bracketed, ''));
};

const readsClassList = callee =>
  memberReads.nameIn(callee) === 'contains' && memberReads.nameIn(memberReads.unwrapped(callee).object) === 'classList';

/** @type {(call: any) => boolean} */
const readsClass = ({callee, arguments: [selector]}) => memberReads.nameIn(callee) === 'getElementsByClassName'
  || readsClassList(callee)
  || (selectorCalls.has(memberReads.nameIn(callee)) && namesClass(writtenSelector(selector)));

/** @type {import('eslint').Rule.RuleModule} */
export const noClassLookups = {
  meta: {
    type: 'problem',
    messages: {
      byClass: 'a class dresses an element: a plain script finds it by a data attribute that names the behavior, '
        + 'such as [data-drag-sortable], or by its element, such as thead, and React code takes it from its own handler, '
        + 'its state or an allowed ref; an exhibit whose sample shows the old way lists its file in classLookupsWithReason'
    }
  },
  create: context => ({
    CallExpression: call => {
      if (readsClass(call)) context.report({node: call, messageId: 'byClass'});
    }
  })
};
