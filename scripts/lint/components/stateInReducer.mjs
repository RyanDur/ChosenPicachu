import {not} from '@ryandur/sand';

/** @type {import('eslint').Rule.RuleModule} */
export const stateInReducer = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      changed: 'state that changes is held in a reducer through useReducer, with named events; '
        + 'useState keeps only a value made once, as const [made] = useState(() => make()). '
        + 'A file that keeps a setter for one of the reasons in .claude/rules/components.md is listed in stateWithReason'
    }
  },
  create(context) {
    /**
     * @param {any} call
     * @returns {boolean}
     */
    const madeOnce = ({parent}) => {
      const kept = parent.type === 'VariableDeclarator' && parent.id.type === 'ArrayPattern' ? parent.id.elements : [];
      return kept.length === 1 && kept[0].type === 'Identifier';
    };
    return {
      'ImportDeclaration[source.value="react"] > ImportSpecifier[imported.name="useState"]': specifier => {
        const [useState] = context.sourceCode.getDeclaredVariables(specifier);
        useState.references
          .filter(({identifier: {parent: call}, identifier}) =>
            call.type === 'CallExpression' && call.callee === identifier && not(madeOnce(call)))
          .forEach(({identifier: {parent: call}}) => context.report({node: call, messageId: 'changed'}));
      }
    };
  }
};
