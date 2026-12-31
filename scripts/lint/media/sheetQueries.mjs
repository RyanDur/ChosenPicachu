/**
 * @param {import('postcss').Container} sheetPart
 * @returns {import('postcss').AtRule[]}
 */
const within = sheetPart => (sheetPart.nodes ?? []).flatMap(child => child.type === 'atrule'
  ? [...(/^(media|container|import|custom-media)$/i.test(child.name) ? [child] : []), ...within(child)]
  : 'nodes' in child ? within(child) : []);

/**
 * @param {string} query
 * @returns {string}
 */
const spelledOut = query => query
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .replace(/ ?([<>]=?) ?/g, ' $1 ')
  .replace(/\( /g, '(')
  .replace(/ \)/g, ')')
  .replace(/ ?, ?/g, ', ');

const importedSheet = /^\s*(?:url\([^)]*\)|"[^"]*"|'[^']*')/i;
const importConditions = /(?:layer|supports)\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|\blayer\b/gi;

/**
 * @param {import('postcss').AtRule} query
 * @returns {string}
 */
const mediaListOf = ({name, params}) => /^import$/i.test(name)
  ? params.replace(importedSheet, '').replace(importConditions, '').trim()
  : /^custom-media$/i.test(name) ? params.replace(/^\s*--[\w-]+/, '').trim() : params;

export const sheetQueries = {within, spelledOut, mediaListOf};
