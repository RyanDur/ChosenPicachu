import {is, not} from '@ryandur/sand';
import {writtenAttributes} from './writtenAttributes.mjs';

/**
 * @param {any} value
 * @returns {boolean}
 */
const saysManual = value => writtenAttributes.says('manual', value);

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
export const popoverClosesWithHistory = {
  meta: {
    type: 'problem',
    messages: {
      unclosed: 'an auto popover stays open through Back and Forward unless its onBeforeToggle closes it, with usePopoverClosing',
      unfound: 'an auto popover opened before hydration stays open unless the ref from usePopoverClosing finds it open'
    }
  },
  create: context => ({
    'JSXOpeningElement[name.type="JSXIdentifier"][name.name!="Menu"]': node => {
      const popover = writtenAttributes.named(node, 'popover');
      if (is(popover) && not(staysOpen(popover))) {
        reportsUnclosedPopover(context, node, name => writtenAttributes.named(node, name));
      }
    },
    ObjectExpression: node => {
      const popover = propertyOf(node, 'popover');
      if (is(popover) && opensAuto(popover)) reportsUnclosedPopover(context, node, name => propertyOf(node, name));
    }
  })
};
