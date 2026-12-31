import {empty, has, maybe, not} from '@ryandur/sand';
import {limit} from './wrap.mjs';

const stringTokenTypes = new Set(['String', 'Template']);
const spaceClosedAtLineEnd = /^}[ \t]*\r?\n/;
const endsInWord = /[^\s<>{}]$/;
const startsWithMarkup = /^[<{]/;
const lineBreakAhead = /^[ \t]*\r?\n(?:[ \t]*\r?\n)*([ \t]*)/;
const indentOfLine = /^[ \t]*/;
const lastWordOfLine = /^(.*\S)( +)([^\s<>{}]+)$/;
const firstWordOfLine = /^([^\s<>{}]+) +(\S.*)$/;
const breakThenWord = /^[ \t]*\n\s*[([“‘]*[\p{L}\p{N}]/u;
const wordThenBreak = /[\p{L}\p{N}.,:;?!…%)\]”’]["']*[ \t]*\n\s*$/u;
const trailingBreak = /[^\S\r\n]*(?:\r?\n[^\S\r\n]*)+$/;
const leadingBreak = /^[ \t]*\r?\n/;
const proseOnLine = /^[ \t]*[^ \t\r\n]/;
const spacesOnly = /^[ \t]+$/;
const whitespaceOnly = /^[ \t\r\n]*$/;
const trailingSpaces = /[ \t]+$/;
const spaceBetweenWords = /\S(?= \S)/g;
const breakWithIndent = /^\r?\n([ \t]*)(?=[^\s<{])/;

/** A space held in `{' '}` at a line's end, which JSX needs only because the break sits beside an element. */
/** @type {import('eslint').Rule.RuleModule} */
const breaksBetweenWords = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
    messages: {
      beside: 'prose breaks between two words, never beside an element; join the line or move a word across the break',
      joined: 'a line break beside an element drops the space between it and this word; keep the word on the element\'s line'
    }
  },
  create(context) {
    const source = context.sourceCode;
    /**
     * @param {import('eslint').AST.Token} token
     * @param {number} line
     * @returns {boolean}
     */
    const onLine = (token, line) => token.loc.start.line <= line && token.loc.end.line >= line;
    /**
     * @param {import('eslint').AST.Token} token
     * @returns {boolean}
     */
    const heldAtLineEnd = token => token.value === "' '" && spaceClosedAtLineEnd.test(source.text.slice(token.range[1]));
    /**
     * @param {number} line
     * @returns {boolean}
     */
    const stringsOn = line =>
      source.ast.tokens.some(token =>
        stringTokenTypes.has(token.type) && not(heldAtLineEnd(token)) && onLine(token, line));
    /**
     * @param {string} text
     * @param {boolean} exemptLine
     * @returns {boolean}
     */
    const fits = (text, exemptLine) => text.length <= limit || exemptLine;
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
    return {
      JSXText: text => {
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
      },
      JSXExpressionContainer: held => {
        const {expression, parent} = held;
        if (expression.type !== 'Literal' || expression.value !== ' ') return;
        if (parent.type !== 'JSXElement' && parent.type !== 'JSXFragment') return;
        const report = fix => context.report({node: held, messageId: 'beside', fix});
        const lineNumber = held.loc.start.line;
        const textBeforeSpace = source.text.slice(held.range[0] - held.loc.start.column, held.range[0]);
        if (textBeforeSpace.trim() === '') return report(null);
        const lineBreak = source.text.slice(held.range[1]).match(lineBreakAhead);
        if (empty(lineBreak)) return;
        const nextAt = held.range[1] + lineBreak[0].length;
        const nextLineNumber = source.getLocFromIndex(nextAt).line;
        const nextLineIndent = lineBreak[1];
        const newline = lineBreak[0].includes('\r') ? '\r\n' : '\n';
        const proseIndent = textBeforeSpace.match(indentOfLine)[0];
        const nextLineText = source.lines[nextLineNumber - 1].trimStart();
        const lineStart = held.range[0] - textBeforeSpace.length;
        const stringOnThisLine = stringsOn(lineNumber);
        const stringOnNextLine = stringsOn(nextLineNumber);

        const moves = [
          {lines: [[`${textBeforeSpace} ${nextLineText}`, stringOnThisLine || stringOnNextLine, 0]], fix: fixer => fixer.replaceTextRange([held.range[0], nextAt], ' ')}
        ];

        const wordBeforeBreak = textBeforeSpace.match(lastWordOfLine);
        if (has(wordBeforeBreak) && endsInWord.test(wordBeforeBreak[1])) {
          const [, kept, , word] = wordBeforeBreak;
          moves.push({
            lines: [[kept, stringOnThisLine, textBeforeSpace.length], [`${proseIndent}${word} ${nextLineText}`, stringOnNextLine, 0]],
            fix: fixer => fixer.replaceTextRange([lineStart + kept.length, nextAt], `${newline}${proseIndent}${word} `)
          });
        }

        const wordAfterBreak = nextLineText.match(firstWordOfLine);
        if (has(wordAfterBreak) && not(startsWithMarkup.test(wordAfterBreak[2]))) {
          const [, word, rest] = wordAfterBreak;
          moves.push({
            lines: [[`${textBeforeSpace} ${word}`, stringOnThisLine, 0], [`${nextLineIndent}${rest}`, stringOnNextLine, nextLineIndent.length + nextLineText.length]],
            fix: fixer => fixer.replaceTextRange([held.range[0], nextAt + word.length + 1], ` ${word}${newline}${nextLineIndent}`)
          });
        }

        const within = moves.find(move => move.lines.every(([text, , was]) => text.length <= Math.max(limit, was)));
        const exempted = moves.find(move => move.lines.every(([text, exemptLine]) => fits(text, exemptLine)));
        return report(maybe(within).or(() => maybe(exempted)).map(move => move.fix).orNull());
      }
    };
  }
};

/** max-len skips any line that holds a string, so a line of prose that holds one needs a rule of its own. */
/** @type {import('eslint').Rule.RuleModule} */
const withinLimit = {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
    messages: {long: 'this line of prose is {{length}} characters; break it between two words by {{limit}}'}
  },
  create(context) {
    const source = context.sourceCode;
    const newline = source.text.includes('\r\n') ? '\r\n' : '\n';
    /** @type {any[]} */
    const texts = [];
    /**
     * @param {any} text
     * @param {number} lineNumber
     * @returns {string}
     */
    const indentBelow = ({parent}, lineNumber) => {
      const indent = source.lines[lineNumber - 1].match(indentOfLine)[0];
      return parent.loc.start.line === lineNumber ? `${indent}  ` : indent;
    };
    /**
     * @param {string} lineText
     * @param {number} lineNumber
     * @returns {{text: any, at: number}[]}
     */
    const breaksOn = (lineText, lineNumber) => texts
      .filter(({loc}) => loc.start.line <= lineNumber && loc.end.line >= lineNumber)
      .flatMap(text => {
        const from = text.loc.start.line === lineNumber ? text.loc.start.column : 0;
        const to = text.loc.end.line === lineNumber ? text.loc.end.column : lineText.length;
        return [...lineText.slice(from, to).matchAll(spaceBetweenWords)]
          .map(({index}) => ({text, at: from + index + 1}));
      });
    return {
      JSXText: text => {
        texts.push(text);
      },
      'Program:exit': () => source.lines
        .map((lineText, index) => ({lineText, lineNumber: index + 1}))
        .filter(({lineText}) => lineText.length > limit)
        .forEach(({lineText, lineNumber}) => {
          const breaks = breaksOn(lineText, lineNumber);
          const lastBreakWithin = breaks.filter(({at}) => at <= limit).at(-1);
          if (not(has(lastBreakWithin))) return;
          const lineStart = source.getIndexFromLoc({line: lineNumber, column: 0});
          const endsAt = lineStart + lineText.length;
          const runningOn = texts.find(({range}) => range[0] < endsAt && range[1] > endsAt
            && source.text.slice(Math.max(range[0], lineStart), endsAt).trim() !== '');
          const lineEnd = maybe(runningOn)
            .mBind(({range}) => maybe(source.text.slice(endsAt, range[1]).match(breakWithIndent)));
          const nextIndent = lineEnd.map(([, indent]) => indent).orElse(indentBelow(lastBreakWithin.text, lineNumber));
          const movedText = lineText.slice(lastBreakWithin.at).trimStart();
          const columnsMovedBack = lineText.length - movedText.length - nextIndent.length;
          const textShown = movedText.replace(trailingSpaces, '');
          const fitsOnceMoved = nextIndent.length + textShown.length <= limit;
          const breaksAgain = breaks.some(({at}) => at > lastBreakWithin.at && at - columnsMovedBack <= limit);
          if (not(fitsOnceMoved || breaksAgain)) return;
          const replacedTo = endsAt + lineEnd.map(([lineBreak]) => lineBreak.length).orElse(0);
          const textBeforeJoined = lineEnd.map(() => `${textShown} `).orElse(movedText);
          context.report({
            loc: {line: lineNumber, column: limit},
            messageId: 'long',
            data: {length: String(lineText.length), limit: String(limit)},
            fix: fixer => fixer.replaceTextRange([lineStart + lastBreakWithin.at, replacedTo],
              `${newline}${nextIndent}${textBeforeJoined}`)
          });
        })
    };
  }
};

const roots = {
  aluminium: 'aluminum', amongst: 'among', artefact: 'artifact', behaviour: 'behavior', centre: 'center',
  cheque: 'check', colour: 'color', cosy: 'cozy', defence: 'defense', favour: 'favor', flavour: 'flavor',
  focussed: 'focused', honour: 'honor', judgement: 'judgment', labour: 'labor', licence: 'license', litre: 'liter',
  metre: 'meter', mould: 'mold', neighbour: 'neighbor', offence: 'offense', programme: 'program',
  sceptical: 'skeptical', theatre: 'theater', tyre: 'tire', whilst: 'while'
};
const verbsEndingIse = ['apologise', 'customise', 'emphasise', 'finalise', 'initialise', 'maximise', 'minimise',
  'normalise', 'optimise', 'organise', 'prioritise', 'realise', 'recognise', 'serialise', 'summarise', 'utilise',
  'visualise'];
const doubledL = ['cancel', 'channel', 'dial', 'duel', 'fuel', 'funnel', 'label', 'level', 'model', 'quarrel', 'signal',
  'total', 'travel', 'tunnel'];
const irregularSpellings = {
  analyse: 'analyze', analysed: 'analyzed', analysing: 'analyzing', analyser: 'analyzer',
  analogue: 'analog', analogues: 'analogs', catalogue: 'catalog', catalogues: 'catalogs', catalogued: 'cataloged',
  cataloguing: 'cataloging', enrol: 'enroll', enrols: 'enrolls', enrolment: 'enrollment', fulfil: 'fulfill',
  fulfils: 'fulfills', fulfilment: 'fulfillment', grey: 'gray', greys: 'grays', greyed: 'grayed', greying: 'graying',
  greyish: 'grayish', practise: 'practice', practised: 'practiced', practises: 'practices', practising: 'practicing'
};

/**
 * @param {string} british
 * @param {string} american
 * @param {[string, string][]} endings
 * @returns {[string, string][]}
 */
const formsWithEndings = (british, american, endings) =>
  endings.map(([ours, theirs]) => [british + ours, american + theirs]);
const sharedEndings = (/** @type {string[]} */ ...endings) =>
  endings.map(end => /** @type {[string, string]} */ ([end, end]));

/**
 * @param {[string, string]} root
 * @returns {[string, string][]}
 */
const family = ([british, american]) => {
  if (british.endsWith('our'))
    return formsWithEndings(british, american, sharedEndings('', 's', 'ed', 'ing', 'ful', 'less', 'able', 'ite', 'ites'));
  if (british.endsWith('re') && american.endsWith('er'))
    return formsWithEndings(british.slice(0, -2), american.slice(0, -2),
      [['re', 'er'], ['res', 'ers'], ['red', 'ered'], ['ring', 'ering']]);
  return formsWithEndings(british, american, sharedEndings('', 's'));
};
const americanFor = Object.fromEntries([
  ...Object.entries(roots).flatMap(family),
  ...verbsEndingIse.flatMap(verb => formsWithEndings(verb.slice(0, -1), `${verb.slice(0, -2)}z`,
    sharedEndings('e', 'ed', 'es', 'ing', 'er', 'ers', 'ation', 'ations'))),
  ...doubledL.flatMap(root => formsWithEndings(root, root, [['led', 'ed'], ['ling', 'ing'], ['ler', 'er'], ['lers', 'ers']])),
  ...Object.entries(irregularSpellings)
]);
const wordsIn = /[A-Z]?[a-z]+|[A-Z]+(?![a-z])/g;
const ariaLabelledBy = /aria-?labelled-?by/gi;

/** @type {import('eslint').Rule.RuleModule} */
const americanSpelling = {
  meta: {type: 'suggestion', schema: [], messages: {british: 'spell it the American way: {{american}}, not {{british}}'}},
  create(context) {
    /**
     * @param {any} node
     * @param {string} name
     */
    const reportBritishWordsIn = (node, name) => [...new Set(maybe(name.replace(ariaLabelledBy, '').match(wordsIn))
      .orElse([]).map(word => word.toLowerCase()))]
      .filter(word => Object.hasOwn(americanFor, word))
      .forEach(british => context.report({node, messageId: 'british', data: {british, american: americanFor[british]}}));
    return {
      Identifier: node => reportBritishWordsIn(node, node.name),
      JSXIdentifier: node => reportBritishWordsIn(node, node.name)
    };
  }
};

export const prose = {
  rules: {'breaks-between-words': breaksBetweenWords, 'within-the-limit': withinLimit, 'american-spelling': americanSpelling},
  patterns: {
    spaceClosedAtLineEnd,
    endsInWord,
    startsWithMarkup,
    lineBreakAhead,
    indentOfLine,
    lastWordOfLine,
    firstWordOfLine,
    breakThenWord,
    wordThenBreak
  }
};
