import {is, maybe, not} from '@ryandur/sand';

/** @type {import('eslint').Rule.RuleModule} */
const noSwitch = {
  meta: {
    type: 'problem',
    messages: {
      switched: 'choose with unions.caseOf from @components/unions over a union\'s tag, or with sand\'s matchOn over a ' +
        'plain value, or write a reducer with reducers.from from @components/store, each case declaring its answer\'s ' +
        'type (Ryan, 2026-12-05)'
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

const isMatchOn = (context, node) => node.type === 'CallExpression' &&
  (named(context, node.callee, 'matchOn') || propertyNamed(node.callee, 'matchOn'));

const isUnionsCase = (context, callee) => (propertyNamed(callee, 'caseOf') || propertyNamed(callee, 'someCaseOf')) &&
  named(context, callee.object, 'unions');

const isReducerOfCases = (context, callee) => (propertyNamed(callee, 'from') || propertyNamed(callee, 'fromSome')) &&
  named(context, callee.object, 'reducers');

/**
 * The cases a call chooses among: the first argument to reducers.from or reducers.fromSome, and the second to
 * unions.caseOf, to unions.someCaseOf and to what matchOn built in this file, called at once or by the name it was
 * given. A matcher built in another file and imported is not seen here.
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').CallExpression} call
 */
const casesOf = (context, {callee, arguments: given}) => {
  if (isUnionsCase(context, callee)) return maybe(given[1]);
  if (isReducerOfCases(context, callee)) return maybe(given[0]);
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
      (property.value.type === 'Identifier' && definitionsOf(context, property.value).some(declaresItsAnswer)));
    const checked = cases => cases.type === 'ObjectExpression'
      ? cases.properties.filter(property => not(declared(property)))
        .forEach(property => context.report({node: property, messageId: 'undeclared'}))
      : context.report({node: cases, messageId: 'elsewhere'});
    return {CallExpression: call => casesOf(context, call).map(checked)};
  }
};

const irregularPastForms = [
  'awoken', 'became', 'brought', 'came', 'chose', 'chosen', 'dealt', 'drawn', 'fell', 'forgotten', 'found', 'gave',
  'given', 'gone', 'grown', 'heard', 'held', 'hidden', 'kept', 'made', 'ran', 'said', 'sat', 'seen', 'sent', 'slid',
  'stood', 'taken', 'told', 'took', 'unheard', 'went', 'withdrawn', 'written'
];

const twoWayWords = ['left', 'let', 'put', 'reread', 'reset'];

/** @param {string} name */
const wordsOf = name => name.split(/(?=[A-Z])/).map(word => word.toLowerCase());

/** @param {string} name */
const hasPastForm = name => wordsOf(name).some(word => irregularPastForms.includes(word) || word.endsWith('ed'));

/** @param {string} name */
const twoWayWordIn = name => maybe(wordsOf(name).find(word => twoWayWords.includes(word)));

const isCreatorsOf = (context, node) => node.type === 'CallExpression' && propertyNamed(node.callee, 'creatorsOf') &&
  named(context, node.callee.object, 'actions');

const makesCreator = (context, callee) => isCreatorsOf(context, callee) ||
  (callee.type === 'Identifier' && definitionsOf(context, callee).some(made => isCreatorsOf(context, made)));

const isStringLiteral = node => node.type === 'Literal' && typeof node.value === 'string';

const nameIn = node => node.type === 'Identifier' ? node.name : node.value;

/**
 * @param {import('eslint').Rule.RuleContext} context
 * @param {import('estree').CallExpression} call
 */
const eventsNamedIn = (context, {callee, arguments: [given]}) => {
  if (not(is(given))) return [];
  if (isReducerOfCases(context, callee) && given.type === 'ObjectExpression') {
    return given.properties.filter(({type, computed}) => type === 'Property' && not(computed)).map(({key}) => key)
      .filter(key => key.type === 'Identifier' || isStringLiteral(key));
  }
  return makesCreator(context, callee) && isStringLiteral(given) ? [given] : [];
};

/** @type {import('eslint').Rule.RuleModule} */
const pastTenseEvents = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      notPast: '{{name}} does not say that something happened: name the event for what happened, in the past tense, ' +
        'as drawTaken or friendAdded. If one of its words is an irregular past form, add that word to ' +
        'irregularPastForms in scripts/lint/unions.mjs. One that can be read another way too goes in twoWayWords ' +
        'there, and the event still needs another name',
      readsTwoWays: '{{name}} reads two ways: {{word}} is a past form, and also a present one or a side, so the name ' +
        'may say what to do or where something is. Name the event in words that only say it happened, as pageExited ' +
        'or gripEnded'
    }
  },
  create(context) {
    return {CallExpression: call => eventsNamedIn(context, call)
      .filter(node => not(hasPastForm(nameIn(node))))
      .forEach(node => {
        const name = nameIn(node);
        context.report({node, ...twoWayWordIn(name)
          .map(word => ({messageId: 'readsTwoWays', data: {name, word}}))
          .orElse({messageId: 'notPast', data: {name}})});
      })};
  }
};

export const unions = {
  rules: {'no-switch': noSwitch, 'declared-answers': declaredAnswers, 'past-tense-events': pastTenseEvents}
};
