import {empty} from '@ryandur/sand';

const functionTypes = new Set(['ArrowFunctionExpression', 'FunctionExpression', 'FunctionDeclaration']);

/** @type {(node: any) => boolean} */
const holds = ({type}) => functionTypes.has(type);

/**
 * @param {any} node
 * @returns {any} the nearest function around the node, or nothing where none is
 */
const around = ({parent}) => empty(parent) || holds(parent) ? parent : around(parent);

/** @type {(visit: (declared: any) => void) => Record<string, (declared: any) => void>} */
const each = visit => Object.fromEntries([...functionTypes].map(type => [type, visit]));

export const functions = {holds, around, each};
