import {is, maybe, not} from '@ryandur/sand';
import devices from '../../e2e/__test_support/devices.json' with {type: 'json'};

const runners = new Set(['test', 'it', 'describe']);

/**
 * @param {any} node
 * @returns {any}
 */
const rootOf = node => node.type === 'MemberExpression' ? rootOf(node.object) : node;

/**
 * @param {any} call
 * @returns {boolean}
 */
const callsPlaywrightsTest = call => {
  const root = rootOf(call.callee);
  return root.type === 'Identifier' && root.name === 'test';
};

/**
 * @param {any} node
 * @returns {string}
 */
const spelled = node => {
  if (not(is(node))) return '';
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'Literal') return String(node.value);
  if (node.type === 'MemberExpression') return `${spelled(node.object)}.${spelled(node.property)}`;
  return '';
};

/**
 * The page is read through these alone: console to hear what it reported, and scrollTo, which jsdom does not
 * carry out, to hear where it scrolled.
 * @param {any[]} args
 * @returns {boolean}
 */
const onlyListens = ([spiedOn, method]) => spelled(spiedOn) === 'console'
  || ['window', 'Element.prototype'].includes(spelled(spiedOn)) && spelled(method) === 'scrollTo';

/** @type {import('eslint').Rule.RuleModule} */
const noDoubleOfOurs = {
  meta: {
    type: 'problem',
    messages: {
      spied: 'a spy may only listen, on console or scrollTo; render the real thing and read what a reader meets',
      silenced: 'a spy on console only listens; a warning printed during the run is a defect, never something to silence',
      mocked: 'the world is stubbed only at its edge, the network through msw; render the real collaborators',
      replaced: 'a spec never replaces a method of the platform\'s or ours; render the real thing and read what a reader meets'
    }
  },
  create: context => ({
    'CallExpression[callee.object.name="vi"][callee.property.name="spyOn"]': node => {
      if (not(onlyListens(node.arguments))) context.report({node, messageId: 'spied'});
      const chained = node.parent.type === 'MemberExpression' && node.parent.object === node ? spelled(node.parent.property) : '';
      if (spelled(node.arguments[0]) === 'console' && chained.startsWith('mock')) context.report({node, messageId: 'silenced'});
    },
    'CallExpression[callee.object.name="vi"][callee.property.name=/^(mock|doMock|importMock|stubGlobal)$/]': node =>
      context.report({node, messageId: 'mocked'}),
    'AssignmentExpression > MemberExpression.left[object.property.name="prototype"]': node =>
      context.report({node, messageId: 'replaced'}),
    'CallExpression[callee.object.name="Object"][callee.property.name="defineProperty"][arguments.0.property.name="prototype"]': node =>
      context.report({node, messageId: 'replaced'})
  })
};

/** @type {import('eslint').Rule.RuleModule} */
const parameterizedForDrift = {
  meta: {
    type: 'problem',
    messages: {
      drift: 'a parameterized test guards drift only: one behavior across browsers, operating systems, engines, the site\'s ' +
        'builds of one feature, or every page in the site\'s page list; disable this rule with a reason that names the drift'
    }
  },
  create: context => ({
    'MemberExpression[property.name=/^(each|for)$/]': node => {
      const root = rootOf(node.object);
      if (root.type === 'Identifier' && runners.has(root.name)) context.report({node, messageId: 'drift'});
    }
  })
};

const deviceOptions = new Set(['viewport', 'screen', 'hasTouch', 'isMobile', 'deviceScaleFactor', 'userAgent']);

/**
 * @param {any} options
 * @returns {boolean}
 */
const namesNoDevice = options => options?.type === 'ObjectExpression'
  && options.properties.every(/** @param {any} option */ option =>
    option.type === 'Property' && not(deviceOptions.has(spelled(option.key))));

/** @type {import('eslint').Rule.RuleModule} */
const devicesAreProjects = {
  meta: {
    type: 'problem',
    messages: {
      pinned: 'test.use takes a literal object that names no device; a journey names its devices by tag, and a project ' +
        'runs it on each'
    }
  },
  create: context => ({
    'CallExpression[callee.type="MemberExpression"][callee.property.name="use"]': node => {
      if (not(callsPlaywrightsTest(node))) return;
      if (not(namesNoDevice(node.arguments[0]))) context.report({node, messageId: 'pinned'});
    }
  })
};

const runTags = new Set([...Object.keys(devices), 'chromium', 'firefox', 'webkit', 'serverRendered'].map(run => `@${run}`));

/**
 * @param {any} options
 * @returns {any[]}
 */
const tagsIn = options => {
  const tagOption = options.properties.find(/** @param {any} option */ option => spelled(option.key) === 'tag');
  return maybe(tagOption)
    .mBind(({value}) => maybe(value))
    .map(tag => tag.type === 'ArrayExpression' ? tag.elements : [tag])
    .orElse([]);
};

/**
 * @param {any} tag
 * @returns {boolean}
 */
const isLiteralWords = tag => is(tag) && tag.type === 'Literal' && typeof tag.value === 'string';

/** Playwright reads an @ anywhere in a title, mid-word too, and everything after it up to a space, as a tag. */
const titleTag = /@\S+/;

const declarers = new Set(['describe', 'only', 'skip', 'fixme', 'fail', 'serial', 'parallel']);

/**
 * @param {any} callee
 * @returns {string[]}
 */
const modifiersOf = callee => callee.type === 'MemberExpression'
  ? [...modifiersOf(callee.object), spelled(callee.property)]
  : [];

/**
 * Playwright reads tags from the titles of tests and groups, never from a step's.
 * @param {any} call
 * @returns {boolean}
 */
const declaresATest = call => callsPlaywrightsTest(call)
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
  return isLiteralWords(title) ? title.value : '';
};

/** @type {import('eslint').Rule.RuleModule} */
const tagsNameARun = {
  meta: {
    type: 'problem',
    messages: {
      unknown: 'a journey\'s tag names a device in e2e/__test_support/devices.json, an engine (@chromium, @firefox, @webkit) ' +
        'or the site rendered by the server (@serverRendered); playwright.config.cjs runs nothing for any other tag',
      unread: 'a journey\'s tag is a literal string, so the lint can check what it names',
      titled: 'a journey\'s title holds no @word; Playwright reads one as a tag, and only the tag option names where a journey runs'
    }
  },
  create: context => ({
    'CallExpression > :matches(Literal, TemplateLiteral).arguments:first-child': title => {
      if (declaresATest(title.parent) && titleTag.test(titleOf(title))) {
        context.report({node: title, messageId: 'titled'});
      }
    },
    CallExpression: call => {
      const [, options, body] = call.arguments;
      if (is(body) && options.type !== 'ObjectExpression' && declaresATest(call)) context.report({node: options, messageId: 'unread'});
    },
    'CallExpression > ObjectExpression.arguments': options => {
      if (not(declaresATest(options.parent))) return;
      options.properties.filter(({type}) => type === 'SpreadElement')
        .forEach(spread => context.report({node: spread, messageId: 'unread'}));
      tagsIn(options).forEach(tag => {
        if (not(isLiteralWords(tag))) context.report({node: maybe(tag).orElse(options), messageId: 'unread'});
        else if (not(runTags.has(tag.value))) context.report({node: tag, messageId: 'unknown'});
      });
    }
  })
};

const skips = new Set(['skip', 'fixme']);

/**
 * @param {any} node
 * @returns {boolean}
 */
const belongsToATest = node => {
  const root = rootOf(node);
  return root.type === 'CallExpression'
    ? belongsToATest(root.callee)
    : root.type === 'Identifier' && ['test', 'testInfo'].includes(root.name);
};

/** @type {import('eslint').Rule.RuleModule} */
const noSkips = {
  meta: {
    type: 'problem',
    messages: {
      skipped: 'no journey is skipped: its tags name the engines and devices it runs on (.claude/rules/journeys.md)'
    }
  },
  create: context => ({
    'CallExpression > MemberExpression.callee': callee => {
      if (skips.has(spelled(callee.property)) && belongsToATest(callee.object)) {
        context.report({node: callee, messageId: 'skipped'});
      }
    }
  })
};

const finders = /^(getBy[A-Z]\w*|locator|frameLocator)$/;
const picks = /^(first|last|nth|and|or)$/;
const isAFunction = given => /^(ArrowFunction|Function)Expression$/.test(given?.type);

const picksAmongTheFound = ({callee, arguments: given}) => {
  const asked = spelled(callee.property);
  return picks.test(asked) || asked === 'all' && given.length === 0 ||
    asked === 'filter' && not(isAFunction(given[0]));
};

/** @type {import('eslint').Rule.RuleModule} */
const throughPageObjects = {
  meta: {
    type: 'problem',
    messages: {
      past: 'a journey acts and asks through a page object in e2e/__test_support, in the words of the person it follows; ' +
        'only the page object finds an element or picks one of several, and the expect stays in the journey (.claude/rules/journeys.md)'
    }
  },
  create: context => ({
    'CallExpression[callee.type="MemberExpression"]': node => {
      if (finders.test(spelled(node.callee.property)) || picksAmongTheFound(node)) context.report({node: node.callee.property, messageId: 'past'});
    }
  })
};

export const tests = {
  rules: {
    'no-double-of-ours': noDoubleOfOurs,
    'parameterized-for-drift': parameterizedForDrift,
    'devices-are-projects': devicesAreProjects,
    'tags-name-a-run': tagsNameARun,
    'no-skips': noSkips,
    'through-page-objects': throughPageObjects
  }
};
