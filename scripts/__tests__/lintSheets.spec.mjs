import {join} from 'node:path';
import stylelint from 'stylelint';
import {describe, expect, it} from 'vitest';
import {sheetImported, sheetName} from '../lint/sheets.mjs';

const importedIn = join(import.meta.dirname, 'fixtures', 'sheets');

const warningsFor = async sheet => {
  const {results: [{warnings}]} = await stylelint.lint({
    code: '.a { margin: 0; }',
    codeFilename: join(importedIn, sheet),
    config: {plugins: [sheetImported], rules: {'chosen/sheet-imported': [true, {importedIn}]}}
  });
  return warnings.map(({text}) => text);
};

describe('chosen/sheet-imported', () => {
  it('should accept a sheet a component imports', async () => {
    expect(await warningsFor('Loaded.css')).toEqual([]);
  });

  it('should accept a sheet another sheet imports', async () => {
    expect(await warningsFor('styles/shared.css')).toEqual([]);
  });

  it('should accept a sheet a frame loads', async () => {
    expect(await warningsFor('Framed.css')).toEqual([]);
  });

  it('should accept a sheet a drawing is built with', async () => {
    expect(await warningsFor('drawings/Drawn.css')).toEqual([]);
  });

  it('should refuse a sheet nothing imports', async () => {
    expect(await warningsFor('Dropped.css')).toHaveLength(1);
  });

  it('should accept a sheet another sheet imports by url', async () => {
    expect(await warningsFor('styles/linked.css')).toEqual([]);
  });

  it('should accept a sheet loaded when it is needed', async () => {
    expect(await warningsFor('Later.css')).toEqual([]);
  });

  it('should refuse a sheet whose import is commented out', async () => {
    expect(await warningsFor('Silenced.css')).toHaveLength(1);
  });

  it('should refuse a sheet left behind under the name of one that is imported', async () => {
    expect(await warningsFor('moved/Loaded.css')).toHaveLength(1);
  });

  it('should refuse a sheet only a spec imports', async () => {
    expect(await warningsFor('OnlyTested.css')).toHaveLength(1);
  });

  it('should refuse a sheet that is only printed', async () => {
    expect(await warningsFor('Printed.css')).toHaveLength(1);
  });

  it('should refuse a sheet only named by its path', async () => {
    expect(await warningsFor('Named.css')).toHaveLength(1);
  });
});

const namesRefusedIn = async sheet => {
  const {results: [{warnings}]} = await stylelint.lint({
    code: '.a { margin: 0; }',
    codeFilename: join(importedIn, sheet),
    config: {plugins: [sheetName], rules: {'chosen/sheet-name': true}}
  });
  return warnings.map(({text}) => text);
};

describe('chosen/sheet-name', () => {
  it('should accept a sheet named in PascalCase', async () => {
    expect(await namesRefusedIn('ChessGame.css')).toEqual([]);
  });

  it('should refuse a sheet that starts with a small letter', async () => {
    expect(await namesRefusedIn('chessGame.css')).toEqual([expect.stringContaining('chessGame.css')]);
  });

  it('should refuse a sheet named with a dash', async () => {
    expect(await namesRefusedIn('Chess-Game.css')).toEqual([expect.stringContaining('Chess-Game.css')]);
  });
});
