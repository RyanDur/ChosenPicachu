import {is, maybe, not} from '@ryandur/sand';

/** @type {import('eslint').Rule.RuleModule} */
const noSwitch = {
  meta: {
    type: 'problem',
    messages: {
      switched: 'choose with unions.caseOf from @components/unions over a union\'s tag, or with sand\'s matchOn over a ' +
        'plain value, each case declaring its answer\'s type (Ryan, 2026-12-05)'
    }
  },
  create(context) {
    return {SwitchStatement: node => context.report({node, messageId: 'switched'})};
  }
};

const isFunction = node => node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression';

const declaresItsAnswer = node => (isFunction(node) || node.type === 'FunctionDeclaration') && is(node.returnType);

/**
 * The variable a name reads, from the scope it is read in outward.
 * @param {import('eslint').Scope.Scope | null} scope
 * @param {string} name
 * @returns {import('@ryandur/sand').Maybe<import('eslint').Scope.Variable>}
 */
const variableNamed = (scope, name) => is(scope)
  ? maybe(scope.set.get(name)).or(() => variableNamed(scope.upper, name))
  : maybe();

/**
 * What a name was defined as: a function declared by that name, or the value a const was given.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').Identifier} name
 */
const definitionsOf = (context, name) => variableNamed(context.sourceCode.getScope(name), name.name)
  .map(variable => variable.defs
    .filter(({type}) => type === 'Variable' || type === 'FunctionName')
    .map(({node}) => node.type === 'VariableDeclarator' ? node.init : node)
    .filter(is))
  .orElse([]);

/**
 * Whether a name reads what a module exports under the given name, however the import renamed it.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').Identifier} name
 * @param {string} exported
 */
const importedAs = (context, name, exported) => variableNamed(context.sourceCode.getScope(name), name.name)
  .map(variable => variable.defs.some(({type, node}) => type === 'ImportBinding' &&
    node.type === 'ImportSpecifier' && maybe(node.imported.name).orElse(node.imported.value) === exported))
  .orElse(false);

const named = (context, node, name) => node.type === 'Identifier' &&
  (node.name === name || importedAs(context, node, name));

const propertyNamed = (node, name) => node.type === 'MemberExpression' && not(node.computed) &&
  node.property.type === 'Identifier' && node.property.name === name;

const functionTypes = ['TSFunctionType', 'TSTypeReference'];

/**
 * Whether a const's own type, a function's type or a named one, gives the function it holds its answer's type.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').Identifier} name
 */
const typedAsAFunction = (context, name) => variableNamed(context.sourceCode.getScope(name), name.name)
  .map(variable => variable.defs.some(({type, node}) => type === 'Variable' &&
    maybe(node.id.typeAnnotation).map(({typeAnnotation}) => functionTypes.includes(typeAnnotation.type)).orElse(false)))
  .orElse(false);

const isMatchOn = (context, node) => node.type === 'CallExpression' &&
  (named(context, node.callee, 'matchOn') || propertyNamed(node.callee, 'matchOn'));

const isUnionsCase = (context, callee) => (propertyNamed(callee, 'caseOf') || propertyNamed(callee, 'someCaseOf')) &&
  named(context, callee.object, 'unions');

/**
 * The cases a call chooses among: the third argument to unions.caseOf or unions.someCaseOf, and the second to what
 * matchOn built in this file, called at once or by the name it was given. A matcher built in another file and imported
 * is not seen here.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').CallExpression} call
 */
const casesOf = (context, {callee, arguments: given}) => {
  if (isUnionsCase(context, callee)) return maybe(given[2]);
  const matched = isMatchOn(context, callee) ||
    (callee.type === 'Identifier' && definitionsOf(context, callee).some(made => isMatchOn(context, made)));
  return matched ? maybe(given[1]) : maybe();
};

/** @type {import('eslint').Rule.RuleModule} */
const declaredAnswers = {
  meta: {
    type: 'problem',
    messages: {
      undeclared: 'a case declares its answer\'s type, `(narrowed): Answer => …`: TypeScript checks no answer it ' +
        'inferred for a field the type doesn\'t have, so a misspelled field would pass',
      elsewhere: 'write the cases in the call that chooses among them, so each case\'s answer is read there'
    }
  },
  create(context) {
    const declared = property => property.type === 'Property' && (declaresItsAnswer(property.value) ||
      (property.value.type === 'Identifier' && (definitionsOf(context, property.value).some(declaresItsAnswer) ||
        typedAsAFunction(context, property.value))));
    const checked = cases => cases.type === 'ObjectExpression'
      ? cases.properties.filter(property => not(declared(property)))
        .forEach(property => context.report({node: property, messageId: 'undeclared'}))
      : context.report({node: cases, messageId: 'elsewhere'});
    return {CallExpression: call => casesOf(context, call).map(checked)};
  }
};

export const unions = {rules: {'no-switch': noSwitch, 'declared-answers': declaredAnswers}};
