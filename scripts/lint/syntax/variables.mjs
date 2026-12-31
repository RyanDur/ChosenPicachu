import {empty} from '@ryandur/sand';

/**
 * @param {string} name
 * @param {any} scope
 * @returns {readonly any[]} where the name is defined, in the nearest scope that has it
 */
const definitionsOf = (name, scope) => {
  if (empty(scope)) return [];
  const variable = scope.set.get(name);
  return empty(variable) ? definitionsOf(name, scope.upper) : variable.defs;
};

const isOneName = ({type, node}) => type === 'Variable' && node.id.type === 'Identifier';

export const variables = {definitionsOf, isOneName};
