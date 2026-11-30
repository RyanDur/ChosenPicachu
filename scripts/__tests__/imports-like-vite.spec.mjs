import {execFileSync} from 'node:child_process';

const underTheHook = code => execFileSync(process.execPath,
  ['--import', './scripts/node/imports-like-vite.mjs', '--input-type=module', '-e', code],
  {encoding: 'utf8'});

describe('node with the vite-like import hook', () => {
  test('should load a package whose CommonJS requires a path without its extension', () => {
    expect(underTheHook("const {expect} = await import('@playwright/test'); console.log(typeof expect);")).toBe('function\n');
  });

  test('should load a TypeScript module named without its extension', () => {
    expect(underTheHook("const {pages} = await import('./e2e/pages'); console.log(Array.isArray(pages));")).toBe('true\n');
  });
});
