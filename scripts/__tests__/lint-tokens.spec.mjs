import {join} from 'node:path';
import stylelint from 'stylelint';
import {describe, expect, it} from 'vitest';
import {durationToken, tokenRead} from '../lint/tokens.mjs';

const readIn = join(import.meta.dirname, 'fixtures', 'tokens');

const held = {names: ['--named-by-a-rule'], sheet: 'src/styles/held.css'};

const warningsFor = async (code, codeFilename = 'src/styles/a.css') => {
  const {results: [{warnings}]} = await stylelint.lint({
    code,
    codeFilename,
    config: {plugins: [tokenRead], rules: {'chosen/token-read': [true, {readIn: [readIn], held}]}}
  });
  return warnings.map(({text}) => text);
};

describe('chosen/token-read', () => {
  it('should accept a token a style sheet reads with var()', async () => {
    expect(await warningsFor(':root { --read-by-a-sheet: 1rem; }')).toEqual([]);
  });

  it('should accept a token a script spells with its dashes', async () => {
    expect(await warningsFor(':root { --read-by-a-script: 500px; }')).toEqual([]);
  });

  it('should accept a token a lint rule holds the sheets to, in the sheet it holds, as the named breakpoints are', async () => {
    expect(await warningsFor(':root { --named-by-a-rule: 600px; }', 'src/styles/held.css')).toEqual([]);
  });

  it('should refuse a held token another sheet defines and nothing reads', async () => {
    expect(await warningsFor(':root { --named-by-a-rule: 600px; }')).toHaveLength(1);
  });

  it('should accept a token markup reads with var()', async () => {
    expect(await warningsFor(':root { --read-by-markup: 1rem; }')).toEqual([]);
  });

  it('should refuse a token a style sheet only defines', async () => {
    expect(await warningsFor(':root { --defined-in-a-sheet: 1rem; }')).toHaveLength(1);
  });

  it('should refuse a token a script names only as a plain word', async () => {
    expect(await warningsFor(':root { --plain-word: 1rem; }')).toHaveLength(1);
  });

  it('should refuse a registered property nothing reads', async () => {
    expect(await warningsFor('@property --nothing-reads-this { syntax: "<length>"; inherits: false; initial-value: 0px; }')).toHaveLength(1);
  });

  it('should accept a registered property a style sheet reads', async () => {
    expect(await warningsFor('@property --read-by-a-sheet { syntax: "<length>"; inherits: false; initial-value: 0px; }')).toEqual([]);
  });

  it('should refuse a token nothing reads', async () => {
    expect(await warningsFor(':root { --nothing-reads-this: 1rem; }')).toHaveLength(1);
  });
});

const durationsIn = async (code, codeFilename = 'src/a.css') => {
  const {results: [{warnings}]} = await stylelint.lint({
    code,
    codeFilename,
    config: {plugins: [durationToken], rules: {'chosen/duration-token': [true, {timing: 'src/styles/timing.css', reset: 'src/styles/reset.css'}]}}
  });
  return warnings.map(({text}) => text);
};

describe('chosen/duration-token', () => {
  it('should point at each written time where it stands', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: '.a { transition: opacity 0.3s, color 0.3s; }',
      codeFilename: 'src/a.css',
      config: {plugins: [durationToken], rules: {'chosen/duration-token': [true, {timing: 'src/styles/timing.css', reset: 'src/styles/reset.css'}]}}
    });
    expect(warnings.map(({column, endColumn}) => [column, endColumn])).toEqual([[26, 30], [38, 42]]);
  });

  it('should refuse an option it does not know', async () => {
    const {results: [{invalidOptionWarnings}]} = await stylelint.lint({
      code: '.a { transition: opacity var(--fade-duration); }',
      codeFilename: 'src/a.css',
      config: {plugins: [durationToken], rules: {'chosen/duration-token': [true, {timming: 'src/styles/timing.css'}]}}
    });
    expect(invalidOptionWarnings).toHaveLength(1);
  });

  it('should refuse a duration in seconds', async () => {
    expect(await durationsIn('.a { transition: opacity 0.3s; }')).toEqual([expect.stringContaining('0.3s is a duration written out')]);
  });

  it('should refuse a duration in milliseconds', async () => {
    expect(await durationsIn('.a { animation: settle 200ms ease-out; }')).toEqual([expect.stringContaining('200ms')]);
  });

  it('should refuse a duration with no leading zero', async () => {
    expect(await durationsIn('.a { transition: height .3s; }')).toEqual([expect.stringContaining('.3s')]);
  });

  it('should refuse a delay as well as a duration', async () => {
    expect(await durationsIn('.a { transition: translate var(--slide-duration) 0.3s; }')).toEqual([expect.stringContaining('0.3s')]);
  });

  it('should refuse a duration a custom property holds outside timing.css', async () => {
    expect(await durationsIn('.a { --pace: 0.3s; }')).toEqual([expect.stringContaining('0.3s')]);
  });

  it('should accept no time at all', async () => {
    expect(await durationsIn('.a { transition-delay: 0s; transition: color 0ms; }')).toEqual([]);
  });

  it('should accept a duration read by var()', async () => {
    expect(await durationsIn('.a { transition: opacity var(--fade-duration); }')).toEqual([]);
  });

  it('should accept a duration named in timing.css', async () => {
    expect(await durationsIn(':root { --fold-duration: 0.3s; }', 'src/styles/timing.css')).toEqual([]);
  });

  it('should accept the near-zero time the reset gives a reader who asks for less motion', async () => {
    expect(await durationsIn('@media (prefers-reduced-motion: reduce) { .a { animation-duration: 0.01ms; } }', 'src/styles/reset.css'))
      .toEqual([]);
  });

  it('should refuse a time in another sheet\'s block for less motion', async () => {
    expect(await durationsIn('@media (prefers-reduced-motion: reduce) { .a { transition-delay: 0.2s; } }'))
      .toEqual([expect.stringContaining('0.2s')]);
  });

  it('should refuse a time in the reset under a query that asks for motion', async () => {
    expect(await durationsIn('@media not (prefers-reduced-motion: reduce) { .a { transition: opacity 0.3s; } }', 'src/styles/reset.css'))
      .toEqual([expect.stringContaining('0.3s')]);
  });

  it('should refuse a unit in capitals', async () => {
    expect(await durationsIn('.a { transition: opacity 0.3S, color 300MS; }'))
      .toEqual([expect.stringContaining('0.3S'), expect.stringContaining('300MS')]);
  });

  it('should refuse a negative delay', async () => {
    expect(await durationsIn('.a { transition-delay: -0.3s; }')).toEqual([expect.stringContaining('-0.3s')]);
  });

  it('should refuse a signed positive time', async () => {
    expect(await durationsIn('.a { transition-delay: +.3s; }')).toEqual([expect.stringContaining('+.3s')]);
  });

  it('should refuse a time given as a fallback in var()', async () => {
    expect(await durationsIn('.a { transition: opacity var(--pace, 1s); }')).toEqual([expect.stringContaining('1s')]);
  });

  it('should accept no time written with decimals', async () => {
    expect(await durationsIn('.a { transition-delay: 0.00s; }')).toEqual([]);
  });

  it('should not read a time in a quoted string', async () => {
    expect(await durationsIn('.a { content: "3s"; font-family: \'1s Font\'; grid-template-areas: "x 2s"; }')).toEqual([]);
  });

  it('should not read a time in a url', async () => {
    expect(await durationsIn('.a { background-image: url(img/12s.png); }')).toEqual([]);
  });

  it('should not read a number in a name as a time', async () => {
    expect(await durationsIn('.a { animation-name: turn2s; grid-area: s1; }')).toEqual([]);
  });

  it('should not read a dashed number in a name as a time', async () => {
    expect(await durationsIn('.a { animation-name: turn-2s; grid-area: row-1s; transition: opacity var(--step-2s); }')).toEqual([]);
  });

  it('should refuse a time in scientific notation', async () => {
    expect(await durationsIn('.a { transition: opacity 3e2ms; }')).toEqual([expect.stringContaining('3e2ms')]);
  });
});
