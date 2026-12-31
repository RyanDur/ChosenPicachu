import {maybe} from '@ryandur/sand';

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
export const americanSpelling = {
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
