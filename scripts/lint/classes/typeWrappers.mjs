const wrappers = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression']);

const wraps = ({type}) => wrappers.has(type);

const removed = node => wraps(node) ? removed(node.expression) : node;

export const typeWrappers = {wraps, removed};
