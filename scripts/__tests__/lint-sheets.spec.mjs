import {join} from 'node:path';
import stylelint from 'stylelint';
import {describe, expect, it} from 'vitest';
import {sheetImported} from '../lint/sheets.mjs';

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
    expect(await warningsFor('shared.css')).toEqual([]);
  });

  it('should accept a sheet a frame loads', async () => {
    expect(await warningsFor('Framed.css')).toEqual([]);
  });

  it('should accept a sheet a drawing is built with', async () => {
    expect(await warningsFor('Drawn.css')).toEqual([]);
  });

  it('should refuse a sheet nothing imports', async () => {
    expect(await warningsFor('Dropped.css')).toHaveLength(1);
  });

  it('should refuse a sheet that is only printed', async () => {
    expect(await warningsFor('Printed.css')).toHaveLength(1);
  });

  it('should refuse a sheet only named by its path', async () => {
    expect(await warningsFor('Named.css')).toHaveLength(1);
  });
});
