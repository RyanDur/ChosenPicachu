import {empty, maybe, not} from '@ryandur/sand';
import {functions, typeWrappers} from '../syntax/index.mjs';
import {componentNames} from './componentNames.mjs';

/**
 * @param {import('@ryandur/sand').Maybe<any>} resolved the scope variable an identifier resolves to, when it resolves
 * @returns {any}
 */
const definitionOf = resolved => {
  const [first] = resolved.mBind(({defs}) => maybe(defs)).orElse([]);
  if (empty(first) || not(['Variable', 'FunctionName'].includes(first.type))) return undefined;
  const definition = first.node;
  return definition.type === 'VariableDeclarator' ? typeWrappers.removed(definition.init) : definition;
};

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
      const definition = value.type === 'Identifier' ? [definitionOf(variableOf(value))] : [];
      return isWritten(value) || [...branchesOf(value), ...definition].some(isJsx);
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
        .filter(({identifier}) =>
          functionsReturningJsx.has(componentNames.functionIn(definitionOf(variableOf(identifier)))))
        .forEach(({node, identifier}) => context.report({node, messageId: 'called', data: {name: identifier.name}}))
    };
  }
};
