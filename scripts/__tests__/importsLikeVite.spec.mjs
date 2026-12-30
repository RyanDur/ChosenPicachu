import {execFileSync} from 'node:child_process';

const outputUnderHook = code => execFileSync(process.execPath,
  ['--import', './scripts/node/importsLikeVite.mjs', '--input-type=module', '-e', code],
  {encoding: 'utf8'});

describe('node with the vite-like import hook', () => {
  test('should load a package whose CommonJS requires a path without its extension', () => {
    expect(outputUnderHook("const {expect} = await import('@playwright/test'); console.log(typeof expect);")).toBe('function\n');
  });

  test('should leave a require it cannot map to a TypeScript file to node', () => {
    expect(outputUnderHook("const {default: said} = await import('./scripts/__tests__/fixtures/hook/requires.cjs'); console.log(said);")).toBe('plain\n');
  });
});
