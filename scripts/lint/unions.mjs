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

const isMatchOn = node => node.type === 'CallExpression' && node.callee.type === 'Identifier' &&
  node.callee.name === 'matchOn';

const isUnionsCase = callee => callee.type === 'MemberExpression' && callee.object.type === 'Identifier' &&
  callee.object.name === 'unions' && callee.property.type === 'Identifier' &&
  ['caseOf', 'someCaseOf'].includes(callee.property.name);

/**
 * The cases a call chooses among: the third argument to unions.caseOf or unions.someCaseOf, and the second to what
 * matchOn built, called at once or by the name it was given.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').CallExpression} call
 */
const casesOf = (context, {callee, arguments: given}) => {
  if (isUnionsCase(callee)) return maybe(given[2]);
  const matched = isMatchOn(callee) ||
    (callee.type === 'Identifier' && definitionsOf(context, callee).some(isMatchOn));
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
      (property.value.type === 'Identifier' && definitionsOf(context, property.value).some(declaresItsAnswer)));
    const checked = cases => cases.type === 'ObjectExpression'
      ? cases.properties.filter(property => not(declared(property)))
        .forEach(property => context.report({node: property, messageId: 'undeclared'}))
      : context.report({node: cases, messageId: 'elsewhere'});
    return {CallExpression: call => casesOf(context, call).map(checked)};
  }
};

export const unions = {rules: {'no-switch': noSwitch, 'declared-answers': declaredAnswers}};
