import {empty, has, not} from '@ryandur/sand';
import {calls, functions, typeWrappers, variables} from '../syntax/index.mjs';
import {componentNames} from './componentNames.mjs';

const contextTags = new Set(['Provider', 'Consumer']);

/**
 * @param {any} definition
 * @returns {boolean} whether it is a module imported whole: by its namespace, or React by its default
 */
const importsWholeModule = ({node, parent}) => node.type === 'ImportNamespaceSpecifier'
  || node.type === 'ImportDefaultSpecifier' && parent.source.value === 'react';

/**
 * @param {any} loaded what a loader gives back
 * @returns {boolean} whether it is the import of a path written out, or what a then makes of one
 */
const importsWrittenPath = loaded => {
  if (loaded.type === 'ImportExpression') return loaded.source.type === 'Literal';
  return loaded.type === 'CallExpression' && loaded.callee.type === 'MemberExpression'
    && calls.nameOf(loaded.callee) === 'then' && importsWrittenPath(loaded.callee.object);
};

/**
 * @param {any} name a JSX name
 * @param {any} definition where the name it starts from was defined
 * @returns {boolean} whether it is a member of a record, not of a context or of a module imported whole
 */
const isRecordMember = (name, definition) => {
  if (name.type !== 'JSXMemberExpression') return false;
  const isContextTag = name.object.type === 'JSXIdentifier' && contextTags.has(name.property.name);
  return not(isContextTag) && not(importsWholeModule(definition));
};

/**
 * @param {any} node a JSX name, `Row` or `build.Row`
 * @returns {any} the name it starts from
 */
const startOf = node => node.type === 'JSXMemberExpression' ? startOf(node.object) : node;

/** @type {import('eslint').Rule.RuleModule} */
export const writtenNames = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      picked: '{{name}} is picked from a value: write the component\'s own name in the JSX, one element per choice'
    }
  },
  create(context) {
    const source = context.sourceCode;
    /**
     * @param {any} identifier
     * @returns {any} where the name it reads was defined
     */
    const definitionNamedBy = identifier => variables.definitionsOf(identifier.name, source.getScope(identifier))[0];
    /**
     * @param {any} inner what memo, forwardRef or lazy is given
     * @param {readonly any[]} passed the definitions passed through on the way to it
     * @returns {boolean} whether that is a component written on the spot, or the name of one that is
     */
    const wrapsWritten = (inner, passed) => {
      if (inner.type !== 'Identifier') return isWrittenHere(inner, passed);
      const definition = definitionNamedBy(inner);
      return has(definition) && not(isLookedUp(definition, passed));
    };
    /**
     * @param {any} value
     * @param {readonly any[]} passed the definitions passed through on the way to it
     * @returns {boolean} whether a value is a component written on the spot, a context, or either wrapped
     */
    const isWrittenHere = (value, passed) => {
      if (componentNames.functionIn(value).map(() => true).orElse(false)) return true;
      if (value.type !== 'CallExpression') return false;
      const isLazy = calls.nameOf(value.callee) === 'lazy';
      const inner = typeWrappers.removed(value.arguments[0]);
      if (not(isLazy) && not(calls.wrapsComponent(value.callee))) return calls.nameOf(value.callee) === 'createContext';
      if (empty(inner)) return false;
      return isLazy && functions.holds(inner) ? importsWrittenPath(inner.body) : wrapsWritten(inner, passed);
    };
    /**
     * @param {any} definition where a JSX name was defined
     * @param {readonly any[]} [passed] the definitions passed through on the way to it
     * @returns {boolean} whether the name was given to a looked-up value, not to a component written or imported
     */
    const isLookedUp = (definition, passed = []) => {
      if (definition.type !== 'Variable') return definition.type === 'Parameter';
      const {init} = definition.node;
      if (not(variables.isOneName(definition)) || empty(init) || passed.includes(definition)) return true;
      return not(isWrittenHere(typeWrappers.removed(init), [...passed, definition]));
    };
    return {
      JSXOpeningElement: ({name}) => {
        if (not(componentNames.isTag(name))) return;
        const definition = definitionNamedBy(startOf(name));
        const isPicked = has(definition) && (isLookedUp(definition) || isRecordMember(name, definition));
        if (isPicked) context.report({node: name, messageId: 'picked', data: {name: source.getText(name)}});
      }
    };
  }
};
