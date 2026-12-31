import {empty, has, is, not} from '@ryandur/sand';
import {heldNames} from './heldNames.mjs';
import {joins} from './joins.mjs';
import {typeWrappers} from './typeWrappers.mjs';
import {variables} from './variables.mjs';

const isName = ({type}) => type === 'Identifier';

const partsOfCall = ({callee, arguments: given}) => {
  if (joins.ofArray(callee))
    return callee.object.type === 'ArrayExpression' || joins.keepsApart(given) ? [callee.object] : [];
  if (joins.ofClasses(callee)) return given;
  return isName(callee) ? [callee] : [];
};

const partsByType = {
  TemplateLiteral: ({expressions}) => expressions,
  CallExpression: partsOfCall,
  ArrayExpression: ({elements}) => elements,
  BinaryExpression: ({operator, left, right}) => operator === '+' ? [left, right] : [],
  SpreadElement: ({argument}) => [argument],
  LogicalExpression: ({operator, left, right}) => operator === '&&' ? [right] : [left, right],
  ConditionalExpression: ({consequent, alternate}) => [consequent, alternate]
};

/**
 * @param {any} node
 * @returns {readonly any[]} the names and members in it that can hold what an element wears
 */
const holdersIn = node => {
  if (not(node)) return [];
  if (isName(node) || node.type === 'MemberExpression') return [node];
  return (partsByType[node.type]?.(node) ?? []).flatMap(holdersIn);
};

/**
 * @param {any} worn
 * @returns {boolean} whether it is called, so what it answers is worn and not what it holds
 */
const isCalled = worn => worn.parent.type === 'CallExpression' && worn.parent.callee === worn;

const memberHoldsSeveral = (worn, record, scope) => record.type === 'ObjectExpression' && not(worn.computed)
  && is(record.properties.some(({key, value}) =>
    has(key) && (key.name ?? key.value) === worn.property.name && heldNames.areSeveral(value, scope)));

const mayHoldListByType = {
  ImportBinding: worn => not(isCalled(worn)) && (isName(worn) || not(worn.computed)),
  FunctionName: (worn, {node}, scope) => isName(worn) && heldNames.areSeveral(node, scope),
  Variable: (worn, definition, scope) => {
    const {init} = definition.node;
    if (not(variables.isOneName(definition)) || empty(init)) return false;
    return isName(worn) ? heldNames.areSeveral(init, scope)
      : memberHoldsSeveral(worn, typeWrappers.removed(init), scope);
  }
};

export const noListHeld = {
  meta: {type: 'problem', messages: {
    held: '{{name}} holds a list of classes: write the classes on the element, and give a look several elements share one class in src/styles (.claude/rules/components.md)',
    unseen: 'this lint cannot see what the imported {{name}} holds, one class or a list: write the classes on the element, and give a look several elements share one class in src/styles (.claude/rules/components.md)'
  }},
  create: context => {
    const judged = worn => {
      const holder = isName(worn) ? worn : worn.object;
      if (not(isName(holder))) return;
      const scope = context.sourceCode.getScope(worn);
      const definitions = variables.definitionsOf(holder.name, scope);
      /** @type {(definition: any) => boolean} */
      const mayHoldList = definition => mayHoldListByType[definition.type]?.(worn, definition, scope) ?? false;
      if (not(definitions.some(mayHoldList))) return;
      const messageId = definitions.some(({type}) => type === 'ImportBinding') ? 'unseen' : 'held';
      context.report({node: worn, messageId, data: {name: context.sourceCode.getText(worn)}});
    };
    return {
      JSXAttribute: ({name, value}) => {
        if (not(/[cC]lassName$/.test(name.name)) || value?.type !== 'JSXExpressionContainer') return;
        const {expression} = value;
        holdersIn(expression.type === 'ArrowFunctionExpression' ? expression.body : expression).forEach(judged);
      }
    };
  }
};
