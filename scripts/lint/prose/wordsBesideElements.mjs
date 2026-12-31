import {has, maybe, not} from '@ryandur/sand';

export const breakThenWord = /^[ \t]*\n\s*[([“‘]*[\p{L}\p{N}]/u;
export const wordThenBreak = /[\p{L}\p{N}.,:;?!…%)\]”’]["']*[ \t]*\n\s*$/u;
const trailingBreak = /[^\S\r\n]*(?:\r?\n[^\S\r\n]*)+$/;
const leadingBreak = /^[ \t]*\r?\n/;
const proseOnLine = /^[ \t]*[^ \t\r\n]/;
const spacesOnly = /^[ \t]+$/;
const whitespaceOnly = /^[ \t\r\n]*$/;

/**
 * @param {import('eslint').Rule.RuleContext} context
 * @returns {(text: any) => void}
 */
export const wordsBesideElements = context => {
  const source = context.sourceCode;
  /**
   * @param {any} node
   * @returns {boolean}
   */
  const showsWords = node => maybe(node)
    .map(({type, openingElement}) => type === 'JSXElement' && not(openingElement.selfClosing))
    .orElse(false);
  /**
   * @param {any} node
   * @returns {boolean}
   */
  const selfClosingComponent = node => maybe(node)
    .map(({type, openingElement}) => type === 'JSXElement' && openingElement.selfClosing === true
      && openingElement.name.type === 'JSXIdentifier' && /^[A-Z]/.test(openingElement.name.name))
    .orElse(false);
  /**
   * @param {any} node
   * @returns {any}
   */
  const placeAmongSiblings = node => maybe(node.parent)
    .map(parent => parent.type === 'JSXElement' || parent.type === 'JSXFragment' || parent.type === 'Program'
      ? node
      : placeAmongSiblings(parent))
    .orElse(node);
  /**
   * @param {any} node
   * @returns {boolean}
   */
  const isComment = node => node.type === 'JSXExpressionContainer' && node.expression.type === 'JSXEmptyExpression';
  /**
   * @param {any} node
   * @returns {boolean}
   */
  const rendersNothing = node => node.type === 'JSXText' && whitespaceOnly.test(node.value);
  /**
   * @param {any} element
   * @returns {boolean}
   */
  const proseCarriesOnPast = element => {
    const placed = placeAmongSiblings(element);
    /** @type {any[]} */
    const siblings = maybe(placed.parent?.children).orElse([]);
    if (not(siblings.includes(placed))) return false;
    /** @type {any[]} */
    const following = siblings.slice(siblings.indexOf(placed) + 1).filter(node => not(isComment(node)));
    if (following.every(rendersNothing)) {
      return maybe(placed.parent)
        .map(parent => parent.type === 'JSXElement' && startsInline(parent) && proseCarriesOnPast(parent))
        .orElse(false);
    }
    const [next, after] = following;
    return next.type === 'JSXText'
      ? proseOnLine.test(next.value) || (spacesOnly.test(next.value)
        && maybe(after).map(({loc}) => loc.start.line === placed.loc.end.line).orElse(false))
      : next.loc.start.line === placed.loc.end.line;
  };
  /**
   * @param {any} element
   * @returns {boolean}
   */
  const startsInline = element => maybe(element.children[0])
    .map(first => first.type !== 'JSXText' || not(leadingBreak.test(source.text.slice(...first.range))))
    .orElse(false);
  /**
   * @param {any} node
   * @returns {boolean}
   */
  const heldSpace = node => maybe(node)
    .map(({type, expression}) => type === 'JSXExpressionContainer'
      && expression.type === 'Literal' && expression.value === ' ')
    .orElse(false);
  return text => {
    const siblings = text.parent.children;
    const at = siblings.indexOf(text);
    const written = source.text.slice(...text.range);
    const closingBreak = written.match(trailingBreak);
    const closesBeforeProseCarriesOn = at === siblings.length - 1 && has(closingBreak)
      && text.parent.type === 'JSXElement' && startsInline(text.parent)
      && not(heldSpace(siblings[at - 1]) && leadingBreak.test(written) && whitespaceOnly.test(written));
    if (closesBeforeProseCarriesOn && proseCarriesOnPast(text.parent)) context.report({node: text, messageId: 'beside'});
    const joinedAfter = (showsWords(siblings[at - 1]) || selfClosingComponent(siblings[at - 1]))
      && breakThenWord.test(text.value);
    const joinedBefore = showsWords(siblings[at + 1]) && wordThenBreak.test(text.value);
    if (joinedAfter || joinedBefore) context.report({node: text, messageId: 'joined'});
  };
};
