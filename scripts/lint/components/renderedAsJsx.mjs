import {empty, maybe, not, nothing} from '@ryandur/sand';
import {functions, typeWrappers} from '../syntax/index.mjs';
import {componentNames} from './componentNames.mjs';

/**
 * @param {import('@ryandur/sand').Maybe<any>} resolved the scope variable an identifier resolves to, when it resolves
 * @returns {import('@ryandur/sand').Maybe<any>} what it was given where it was defined
 */
const definitionOf = resolved => resolved.mBind(({defs}) => maybe(defs[0])).mBind(({type, node}) => {
  if (not(['Variable', 'FunctionName'].includes(type))) return nothing();
  return maybe(node.type === 'VariableDeclarator' ? typeWrappers.removed(node.init) : node);
});

const isWritten = ({type}) => type === 'JSXElement' || type === 'JSXFragment';

const branchesOf = ({type, consequent, alternate, right}) => {
  if (type === 'ConditionalExpression') return [consequent, alternate];
  return type === 'LogicalExpression' ? [right] : [];
};

/** @type {import('eslint').Rule.RuleModule} */
export const renderedAsJsx = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      called: 'render {{name}} as JSX, <Name …/>, and name it in PascalCase if it isn\'t'
    }
  },
  create(context) {
    const source = context.sourceCode;
    const functionsReturningJsx = new Set();
    const callsByName = [];
    const variableOf = identifier =>
      maybe(source.getScope(identifier).references.find(each => each.identifier === identifier))
        .mBind(({resolved}) => maybe(resolved));
    /**
     * @param {any} node
     * @returns {boolean}
     */
    const isJsx = node => {
      const value = typeWrappers.removed(node);
      if (empty(value)) return false;
      return isWritten(value) || branchesOf(value).some(isJsx)
        || (value.type === 'Identifier' && definitionOf(variableOf(value)).map(isJsx).orElse(false));
    };
    return {
      'ArrowFunctionExpression[expression=true]': arrow => {
        if (isJsx(arrow.body)) functionsReturningJsx.add(arrow);
      },
      ReturnStatement: statement => {
        if (isJsx(statement.argument)) functionsReturningJsx.add(functions.around(statement));
      },
      CallExpression: call => {
        if (call.callee.type === 'Identifier') callsByName.push({node: call, identifier: call.callee});
        const mapped = call.callee.type === 'MemberExpression' && call.callee.property.name === 'map';
        call.arguments.filter(argument => mapped && argument.type === 'Identifier')
          .forEach(argument => callsByName.push({node: argument, identifier: argument}));
      },
      'Program:exit': () => callsByName
        .filter(({identifier}) => definitionOf(variableOf(identifier)).mBind(componentNames.functionIn)
          .map(called => functionsReturningJsx.has(called)).orElse(false))
        .forEach(({node, identifier}) => context.report({node, messageId: 'called', data: {name: identifier.name}}))
    };
  }
};
