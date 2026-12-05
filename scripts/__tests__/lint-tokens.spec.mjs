import {join} from 'node:path';
import stylelint from 'stylelint';
import {describe, expect, it} from 'vitest';
import {tokenRead} from '../lint/tokens.mjs';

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
