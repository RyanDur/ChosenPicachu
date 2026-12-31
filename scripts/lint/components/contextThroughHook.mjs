export const contextThroughHook = {
  meta: {
    type: 'problem',
    docs: {description: 'a component reads a context through its hook'},
    schema: [],
    messages: {read: 'a component reads a context through the hook named for it, never by useContext or use (.claude/rules/modules.md)'}
  },
  create: context => {
    /** @param {any} node */
    const refuse = node => context.report({node, messageId: 'read'});
    return {
      'ImportDeclaration[source.value="react"] ImportSpecifier[imported.name=/^use(Context)?$/]': refuse,
      'MemberExpression[object.name="React"][property.name=/^use(Context)?$/]': refuse
    };
  }
};
