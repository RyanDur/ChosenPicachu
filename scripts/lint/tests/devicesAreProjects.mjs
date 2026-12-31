import {not} from '@ryandur/sand';
import {testCalls} from './testCalls.mjs';

const deviceOptions = new Set(['viewport', 'screen', 'hasTouch', 'isMobile', 'deviceScaleFactor', 'userAgent']);

/**
 * @param {any} options
 * @returns {boolean}
 */
const namesNoDevice = options => options?.type === 'ObjectExpression'
  && options.properties.every(/** @param {any} option */ option =>
    option.type === 'Property' && not(deviceOptions.has(testCalls.spelled(option.key))));

/** @type {import('eslint').Rule.RuleModule} */
export const devicesAreProjects = {
  meta: {
    type: 'problem',
    messages: {
      pinned: 'test.use takes a literal object that names no device; a journey names its devices by tag, and a project ' +
        'runs it on each'
    }
  },
  create: context => ({
    'CallExpression[callee.type="MemberExpression"][callee.property.name="use"]': node => {
      if (not(testCalls.isPlaywrights(node))) return;
      if (not(namesNoDevice(node.arguments[0]))) context.report({node, messageId: 'pinned'});
    }
  })
};
