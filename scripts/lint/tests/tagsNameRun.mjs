import {is, maybe, not} from '@ryandur/sand';
import devices from '../../../e2e/__test_support/devices.json' with {type: 'json'};
import {texts} from '../syntax/index.mjs';
import {testCalls} from './testCalls.mjs';

const runTags = new Set([...Object.keys(devices), 'firefox', 'webkit', 'serverRendered'].map(run => `@${run}`));

/**
 * @param {any} options
 * @returns {any[]}
 */
const tagsIn = options => {
  const tagOption = options.properties.find(/** @param {any} option */ option => testCalls.spelled(option.key) === 'tag');
  return maybe(tagOption)
    .mBind(({value}) => maybe(value))
    .map(tag => tag.type === 'ArrayExpression' ? tag.elements : [tag])
    .orElse([]);
};

/** Playwright reads an @ anywhere in a title, mid-word too, and everything after it up to a space, as a tag. */
const titleTag = /@\S+/;

const declarers = new Set(['describe', 'only', 'skip', 'fixme', 'fail', 'serial', 'parallel']);

/**
 * @param {any} callee
 * @returns {string[]}
 */
const modifiersOf = callee => callee.type === 'MemberExpression'
  ? [...modifiersOf(callee.object), testCalls.spelled(callee.property)]
  : [];

/**
 * Playwright reads tags from the titles of tests and groups, never from a step's.
 * @param {any} call
 * @returns {boolean}
 */
const declaresTestOrGroup = call => testCalls.isPlaywrights(call)
  && modifiersOf(call.callee).every(modifier => declarers.has(modifier));

/**
 * Playwright reads the title as it runs, with each expression filled in, so each one stands in as a word here.
 * @param {any} title
 * @returns {string}
 */
const titleOf = title => {
  if (title.type === 'TemplateLiteral') {
    return title.quasis.map(/** @param {any} quasi */ quasi => quasi.value.cooked).join('x');
  }
  return texts.holds(title) ? title.value : '';
};

/** @type {import('eslint').Rule.RuleModule} */
export const tagsNameRun = {
  meta: {
    type: 'problem',
    messages: {
      unknown: 'a journey\'s tag names a device in e2e/__test_support/devices.json, an engine to run in beside ' +
        'Chromium (@firefox, @webkit) or the site rendered by the server (@serverRendered); playwright.config.cjs reads no other tag',
      unread: 'a journey\'s tag is a literal string, so the lint can check what it names',
      titled: 'a journey\'s title holds no @word; Playwright reads one as a tag, and only the tag option names where a journey runs'
    }
  },
  create: context => ({
    'CallExpression > :matches(Literal, TemplateLiteral).arguments:first-child': title => {
      if (declaresTestOrGroup(title.parent) && titleTag.test(titleOf(title))) {
        context.report({node: title, messageId: 'titled'});
      }
    },
    CallExpression: call => {
      const [, options, body] = call.arguments;
      if (is(body) && options.type !== 'ObjectExpression' && declaresTestOrGroup(call)) context.report({node: options, messageId: 'unread'});
    },
    'CallExpression > ObjectExpression.arguments': options => {
      if (not(declaresTestOrGroup(options.parent))) return;
      options.properties.filter(({type}) => type === 'SpreadElement')
        .forEach(spread => context.report({node: spread, messageId: 'unread'}));
      tagsIn(options).forEach(tag => {
        if (not(is(tag) && texts.holds(tag))) context.report({node: maybe(tag).orElse(options), messageId: 'unread'});
        else if (not(runTags.has(tag.value))) context.report({node: tag, messageId: 'unknown'});
      });
    }
  })
};
