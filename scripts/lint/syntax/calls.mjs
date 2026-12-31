/**
 * @param {any} callee what a call calls
 * @returns {string} its name, bare or on what holds it
 */
const nameOf = callee => callee.type === 'MemberExpression' ? callee.property.name : callee.name;

/**
 * @param {any} callee what a call calls
 * @returns {boolean} whether it is memo or forwardRef, bare or on React
 */
const wrapsComponent = callee => ['memo', 'forwardRef'].includes(nameOf(callee));

export const calls = {nameOf, wrapsComponent};
