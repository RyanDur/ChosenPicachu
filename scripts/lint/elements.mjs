import {is, not} from '@ryandur/sand';

/** @type {import('eslint').Rule.RuleModule} */
const noDiv = {
  meta: {
    type: 'problem',
    messages: {meaningless: 'a div means nothing to a reader; write the element that says what the part is, or let the parent\'s grid place its children'}
  },
  create: context => ({
    'JSXOpeningElement[name.type="JSXIdentifier"][name.name="div"]': node => context.report({node, messageId: 'meaningless'})
  })
};

/**
 * @param {any} node
 * @returns {any}
 */
const firstPartOf = node => node.children.find(child => child.type !== 'JSXText' || child.value.trim() !== '');

/**
 * @param {any} node
 * @param {string} name
 * @returns {boolean}
 */
const isElement = (node, name) => is(node) && node.type === 'JSXElement' && node.openingElement.name.name === name;

/** @type {import('eslint').Rule.RuleModule} */
const stepOpensWithItsHeading = {
  meta: {
    type: 'problem',
    messages: {unheaded: 'a step opens with its StepHeading, so a reader moving by headings reaches every step'}
  },
  create: context => ({
    'JSXElement[openingElement.name.name="Step"]': node => {
      if (not(isElement(firstPartOf(node), 'StepHeading'))) context.report({node: node.openingElement, messageId: 'unheaded'});
    }
  })
};

/** @type {import('eslint').Rule.RuleModule} */
const fieldsetOpensWithItsLegend = {
  meta: {
    type: 'problem',
    messages: {unnamed: 'a fieldset is named by the legend that opens it, off screen when the group shows its own heading'}
  },
  create: context => ({
    'JSXElement[openingElement.name.name="fieldset"]': node => {
      if (not(isElement(firstPartOf(node), 'legend'))) context.report({node: node.openingElement, messageId: 'unnamed'});
    }
  })
};

/** @type {import('eslint').Rule.RuleModule} */
const noFooterInDialog = {
  meta: {
    type: 'problem',
    messages: {landmark: 'a footer inside a dialog is a second landmark; the dialog\'s actions sit in its form'}
  },
  create: context => ({
    'JSXElement[openingElement.name.name=/^(dialog|Modal)$/] JSXOpeningElement[name.name="footer"]': node =>
      context.report({node, messageId: 'landmark'})
  })
};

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

/**
 * @param {any} property
 * @param {boolean} computed
 * @returns {string | undefined}
 */
const nameOf = (property, computed) => {
  if (!computed) return property?.name;
  if (property?.type === 'Literal') return property.value;
  if (property?.type === 'TemplateLiteral' && property.expressions.length === 0) return property.quasis[0].value.cooked;
  return undefined;
};

const standInName = 'x';

const wrappers = new Set(['TSNonNullExpression', 'TSAsExpression', 'TSSatisfiesExpression', 'ChainExpression']);

/**
 * @param {any} argument
 * @returns {string}
 */
const writtenSelector = argument => {
  if (wrappers.has(argument?.type)) return writtenSelector(argument.expression);
  if (argument?.type === 'Literal' && typeof argument.value === 'string') return argument.value;
  if (argument?.type === 'TemplateLiteral') {
    return argument.quasis.map((quasi, at) => at === 0 ? quasi.value.cooked
      : `${writtenSelector(argument.expressions[at - 1]) || standInName}${quasi.value.cooked}`).join('');
  }
  if (argument?.type === 'ConditionalExpression') {
    return `${writtenSelector(argument.consequent)} ${writtenSelector(argument.alternate)}`;
  }
  if (argument?.type === 'LogicalExpression') return `${writtenSelector(argument.left)} ${writtenSelector(argument.right)}`;
  if (argument?.type === 'BinaryExpression' && argument.operator === '+') {
    return `${writtenSelector(argument.left) || standInName}${writtenSelector(argument.right) || standInName}`;
  }
  return '';
};

/**
 * @param {any} node
 * @returns {any}
 */
const unwrapped = node => wrappers.has(node.type) ? unwrapped(node.expression) : node;

/** @type {import('eslint').Rule.RuleModule} */
const noClassLookups = {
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
      const callee = unwrapped(call.callee);
      if (callee.type !== 'MemberExpression') return;
      const named = nameOf(callee.property, callee.computed);
      const readsClass = named === 'getElementsByClassName'
        || (named === 'contains' && unwrapped(callee.object).type === 'MemberExpression'
          && nameOf(unwrapped(callee.object).property, unwrapped(callee.object).computed) === 'classList')
        || (selectorCalls.has(named) && namesClass(writtenSelector(call.arguments[0])));
      if (readsClass) context.report({node: call, messageId: 'byClass'});
    }
  })
};

const lookups = new Set([
  'querySelector', 'querySelectorAll', 'closest', 'matches', 'getElementById', 'getElementsByClassName',
  'getElementsByTagName', 'getElementsByName', 'namedItem', 'elementFromPoint', 'elementsFromPoint',
  'createTreeWalker', 'createNodeIterator', 'assignedElements', 'assignedNodes', 'composedPath', 'caretPositionFromPoint'
]);
const walks = new Set([
  'parentElement', 'parentNode', 'firstElementChild', 'lastElementChild', 'nextElementSibling',
  'previousElementSibling', 'offsetParent', 'childNodes', 'firstChild', 'lastChild', 'nextSibling', 'previousSibling',
  'tHead', 'tBodies', 'tFoot', 'assignedSlot', 'ownerElement', 'selectedOptions', 'commandForElement'
]);

/** @type {import('eslint').Rule.RuleModule} */
const noLookupsInReact = {
  meta: {
    type: 'problem',
    messages: {
      lookup: 'React code takes an element from its own handler, its state or context, or a ref under '
        + 'components.md\'s reasons, never by a lookup or a walk through the page'
    }
  },
  create: context => ({
    CallExpression: call => {
      const callee = unwrapped(call.callee);
      if (callee.type === 'MemberExpression' && lookups.has(nameOf(callee.property, callee.computed))) {
        context.report({node: call, messageId: 'lookup'});
      }
    },
    MemberExpression: member => {
      if (walks.has(nameOf(member.property, member.computed))) context.report({node: member, messageId: 'lookup'});
    },
    'ObjectPattern > Property': property => {
      if (walks.has(nameOf(property.key, property.computed))) context.report({node: property.key, messageId: 'lookup'});
    }
  })
};

/**
 * @param {any} node
 * @param {string} name
 * @returns {any}
 */
const attributeOf = (node, name) =>
  node.attributes.find(attribute => attribute.type === 'JSXAttribute' && attribute.name.name === name);

/**
 * @param {any} written
 * @returns {any}
 */
const readThrough = written => ['TSAsExpression', 'TSSatisfiesExpression'].includes(written?.type)
  ? readThrough(written.expression)
  : written;

/**
 * @param {string} word
 * @param {any} value
 * @returns {boolean}
 */
const says = (word, value) => {
  const written = readThrough(value?.type === 'JSXExpressionContainer' ? value.expression : value);
  if (written?.type === 'Literal') return written.value === word;
  return written?.type === 'TemplateLiteral' && written.expressions.length === 0 &&
    written.quasis[0].value.cooked === word;
};

/**
 * @param {any} value
 * @returns {boolean}
 */
const saysManual = value => says('manual', value);

/**
 * @param {any} popover
 * @returns {boolean}
 */
const staysOpen = popover => saysManual(popover.value);

/**
 * @param {any} node
 * @param {string} name
 * @returns {any}
 */
const propertyOf = (node, name) => node.properties.find(property =>
  property.type === 'Property' && not(property.computed) &&
  (property.key.name === name || property.key.value === name));

/**
 * @param {any} popover
 * @returns {boolean}
 */
const opensAuto = popover => not(['ObjectExpression', 'ArrayExpression'].includes(popover.value.type)) &&
  not(saysManual(popover.value));

/**
 * @param {import('eslint').Rule.RuleContext} context
 * @param {any} node
 * @param {(name: string) => any} holds
 */
const reportsUnclosedPopover = (context, node, holds) => {
  if (not(holds('onBeforeToggle'))) context.report({node, messageId: 'unclosed'});
  else if (not(holds('ref'))) context.report({node, messageId: 'unfound'});
};

/** @type {import('eslint').Rule.RuleModule} */
const popoverClosesWithHistory = {
  meta: {
    type: 'problem',
    messages: {
      unclosed: 'an auto popover stays open through Back and Forward unless its onBeforeToggle closes it, with usePopoverClosing',
      unfound: 'an auto popover opened before hydration stays open unless the ref from usePopoverClosing finds it open'
    }
  },
  create: context => ({
    'JSXOpeningElement[name.type="JSXIdentifier"][name.name!="Menu"]': node => {
      const popover = attributeOf(node, 'popover');
      if (is(popover) && not(staysOpen(popover))) {
        reportsUnclosedPopover(context, node, name => attributeOf(node, name));
      }
    },
    ObjectExpression: node => {
      const popover = propertyOf(node, 'popover');
      if (is(popover) && opensAuto(popover)) reportsUnclosedPopover(context, node, name => propertyOf(node, name));
    }
  })
};

const opensThroughModalOpener = {
  meta: {
    type: 'problem', schema: [], docs: {description: 'a button that opens a dialog is a ModalOpener'},
    messages: {unfocused: 'Safari gives a pressed button no focus, so its dialog has nowhere to give the focus back to; write a ModalOpener'}
  },
  create: context => ({
    'JSXOpeningElement[name.name="button"]': node => {
      const command = attributeOf(node, 'command');
      if (is(command) && says('show-modal', command.value)) context.report({node, messageId: 'unfocused'});
    }
  })
};

export const elements = {rules: {
  'no-class-lookups': noClassLookups,
  'no-lookups-in-react': noLookupsInReact,
  'no-div': noDiv,
  'step-opens-with-its-heading': stepOpensWithItsHeading,
  'fieldset-opens-with-its-legend': fieldsetOpensWithItsLegend,
  'no-footer-in-a-dialog': noFooterInDialog,
  'opens-through-modal-opener': opensThroughModalOpener,
  'popover-closes-with-history': popoverClosesWithHistory
}};
