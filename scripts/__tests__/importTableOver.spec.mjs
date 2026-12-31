import {Linter} from 'eslint';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {ownDirectoryOver} from '../lint/structure/index.mjs';
import {wantedExportsOver} from '../lint/structure/wantedExportsOver.mjs';

describe('the imports read by a process that keeps running', () => {
  let src;
  const at = path => join(src, path);
  const refusals = rule => new Linter({cwd: src}).verify(
    "import {words} from './words';",
    [{files: ['**/*.tsx'], plugins: {structure: {rules: {'own-directory': rule}}}, rules: {'structure/own-directory': 'error'}}],
    {filename: at('steps/Story.tsx')}
  ).map(({ruleId}) => ruleId);
  const aSecondPasses = () => vi.advanceTimersByTime(1000);

  beforeEach(() => {
    vi.useFakeTimers({toFake: ['performance']});
    src = mkdtempSync(join(tmpdir(), 'import-table-'));
    mkdirSync(at('steps'));
    writeFileSync(at('steps/words.ts'), 'export const words = {};');
    writeFileSync(at('steps/Story.tsx'), "import {words} from './words';");
    writeFileSync(at('steps/Tally.tsx'), '');
    writeFileSync(at('Page.tsx'), "import {marks} from './steps';");
  });
  afterEach(() => {
    vi.useRealTimers();
    rmSync(src, {recursive: true});
  });

  test('should accept a helper once a second component reads it', () => {
    const rule = ownDirectoryOver(src);
    expect(refusals(rule)).toEqual(['structure/own-directory']);
    writeFileSync(at('steps/Tally.tsx'), "import {words} from './words';");

    aSecondPasses();

    expect(refusals(rule)).toEqual([]);
  });

  test('should refuse a helper once the only other component that read it is gone', () => {
    writeFileSync(at('steps/Echo.tsx'), "import {words} from './words';");
    const rule = ownDirectoryOver(src);
    expect(refusals(rule)).toEqual([]);
    rmSync(at('steps/Echo.tsx'));

    aSecondPasses();

    expect(refusals(rule)).toEqual(['structure/own-directory']);
  });

  test('should let an index export a name once a file outside imports it', () => {
    const wantedExports = wantedExportsOver([src]);
    expect([...wantedExports(at('steps'))]).toEqual(['marks']);
    writeFileSync(at('Page.tsx'), "import {marks, words} from './steps';");

    aSecondPasses();

    expect([...wantedExports(at('steps'))]).toEqual(['marks', 'words']);
  });

  test('should look at the disk once a second at most, since a look before every file slows the lint', () => {
    const wantedExports = wantedExportsOver([src]);
    wantedExports(at('steps'));
    writeFileSync(at('Page.tsx'), "import {marks, words} from './steps';");

    expect([...wantedExports(at('steps'))]).toEqual(['marks']);
  });
});
