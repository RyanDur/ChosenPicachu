import {join} from 'node:path';
import stylelint from 'stylelint';
import {describe, expect, it} from 'vitest';
import {namedBreakpointsPlugin, phoneQueryCopiesPlugin} from '../lint/media.mjs';

const fixtures = join(import.meta.dirname, 'fixtures', 'media');

const warningsFor = async (code, rules) => {
  const {results: [{warnings}]} = await stylelint.lint({
    code,
    codeFilename: join(import.meta.dirname, '..', '..', 'src', 'a.css'),
    config: {plugins: [phoneQueryCopiesPlugin, namedBreakpointsPlugin], rules}
  });
  return warnings.map(({text}) => text);
};

const phoneWarnings = code => warningsFor(code, {'chosen/phone-query': [true, {queryIn: join(fixtures, 'phoneQuery.ts')}]});
const lineWarnings = (code, own = []) =>
  warningsFor(code, {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing.css'), own: {'src/a.css': own}}]});

describe('chosen/phone-query', () => {
  it('should accept the whole query as phoneQuery writes it', async () => {
    expect(await phoneWarnings('@media (width <= 600px), (width <= 1100px) and (height <= 600px) {}')).toEqual([]);
  });

  it('should refuse a whole copy with another number', async () => {
    expect(await phoneWarnings('@media (width <= 600px), (width <= 1000px) and (height <= 600px) {}')).toHaveLength(1);
  });

  it('should refuse a stale copy that another condition follows', async () => {
    expect(await phoneWarnings('@media (width <= 610px), (width <= 1100px) and (height <= 600px), (pointer: coarse) {}'))
      .toHaveLength(1);
  });

  it('should refuse a stale copy the sheet wraps across lines', async () => {
    expect(await phoneWarnings('@media (width <= 600px),\n  (width <= 1100px) and (height <= 500px) {}')).toHaveLength(1);
  });

  it('should accept the sideways half as phoneQuery writes it', async () => {
    expect(await phoneWarnings('@media (width <= 1100px) and (height <= 600px) {}')).toEqual([]);
  });

  it('should refuse a sideways half with another number', async () => {
    expect(await phoneWarnings('@media (width <= 1100px) and (height <= 500px) {}')).toHaveLength(1);
  });

  it('should accept the query turned around, for a window that is not a phone, as phoneQuery says it', async () => {
    expect(await phoneWarnings('@media (width > 1100px), (width > 600px) and (height > 600px) {}')).toEqual([]);
  });

  it('should accept the turned-around range as phoneQuery says it', async () => {
    expect(await phoneWarnings('@media (width > 1100px), (600px < width <= 1100px) and (height > 600px) {}')).toEqual([]);
  });

  it('should refuse the turned-around range with another number', async () => {
    expect(await phoneWarnings('@media (width > 1100px), (600px < width <= 1100px) and (height > 500px) {}')).toHaveLength(1);
  });

  it('should accept the tablet range held upright as phoneQuery says it', async () => {
    expect(await phoneWarnings('@media (600px < width <= 1100px) and (height > 600px) {}')).toEqual([]);
  });

  it('should refuse the tablet range held upright with another number', async () => {
    expect(await phoneWarnings('@media (600px < width <= 1100px) and (height > 500px) {}')).toHaveLength(1);
  });

  it('should leave a tablet range of its own alone when it stops short of the wide line', async () => {
    expect(await phoneWarnings('@media (600px < width <= 760px) and (height > 600px) {}')).toEqual([]);
  });

  it('should read a copy written in capitals', async () => {
    expect(await phoneWarnings('@media (WIDTH <= 600px), (width <= 1100px) AND (height <= 500px) {}')).toHaveLength(1);
  });

  it('should read a copy with no space before and', async () => {
    expect(await phoneWarnings('@media (width <= 1100px)and (height <= 500px) {}')).toHaveLength(1);
  });

  it('should refuse the query turned around with another number', async () => {
    expect(await phoneWarnings('@media (width > 1100px), (width > 600px) and (height > 500px) {}')).toHaveLength(1);
  });

  it('should read a copy however its spaces are written', async () => {
    expect(await phoneWarnings('@media (width<=1100px) and (height<=500px) {}')).toHaveLength(1);
  });

  it('should say so once per sheet when phoneQuery.ts holds no query it can read', async () => {
    expect(await warningsFor('@media (width <= 600px) {}',
      {'chosen/phone-query': [true, {queryIn: join(fixtures, 'spacing.css')}]})).toEqual([expect.stringContaining('holds no phoneQuery')]);
  });

  it('should leave a sideways breakpoint of its own alone, when it shares no line with phoneQuery', async () => {
    expect(await phoneWarnings('@media (width <= 900px) and (height <= 500px) {}')).toEqual([]);
  });

  it('should leave a sideways breakpoint of its own alone when its height is phoneQuery\'s low line', async () => {
    expect(await phoneWarnings('@media (width <= 1547px) and (height <= 600px) {}')).toEqual([]);
  });

  it('should leave a sideways breakpoint of its own alone when its width is phoneQuery\'s upright line', async () => {
    expect(await phoneWarnings('@media (width <= 600px) and (height <= 500px) {}')).toEqual([]);
  });

  it('should refuse a whole copy that shares no line with phoneQuery', async () => {
    expect(await phoneWarnings('@media (width <= 640px), (width <= 1200px) and (height <= 640px) {}')).toHaveLength(1);
  });

  it('should refuse a turned-around copy that shares no line with phoneQuery', async () => {
    expect(await phoneWarnings('@media (width > 1200px), (width > 640px) and (height > 640px) {}')).toHaveLength(1);
  });

  it('should say so when phoneQuery.ts can\'t be found', async () => {
    expect(await warningsFor('@media (width <= 600px) {}',
      {'chosen/phone-query': [true, {queryIn: join(fixtures, 'gone.ts')}]})).toEqual([expect.stringContaining('can\'t be found')]);
  });

  it('should leave a query of another shape alone', async () => {
    expect(await phoneWarnings('@media (width > 900px) and (height > 600px) {}')).toEqual([]);
  });
});

describe('chosen/named-breakpoints', () => {
  it('should accept a query that breaks at a named breakpoint', async () => {
    expect(await lineWarnings('@media (width <= 600px) {}')).toEqual([]);
  });

  it('should read a breakpoint in rem at the root\'s 10px', async () => {
    expect(await lineWarnings('@container (width <= 110rem) {}')).toEqual([]);
  });

  it('should read a breakpoint in rem at the root\'s 10px when spacing.css doesn\'t name it', async () => {
    expect(await lineWarnings('@container (width <= 61rem) {}')).toEqual([expect.stringContaining('610px is not a named breakpoint')]);
  });

  it('should read a breakpoint in em', async () => {
    expect(await lineWarnings('@container (width < 14em) {}', ['14em'])).toEqual([]);
  });

  it('should hold a breakpoint in em in a media query to the sheet\'s own breakpoints', async () => {
    expect(await lineWarnings('@media (width < 16em) {}', ['16em'])).toEqual([]);
  });

  it('should refuse a breakpoint written with =', async () => {
    expect(await lineWarnings('@media (width = 610px) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint in a unit it can\'t read', async () => {
    expect(await lineWarnings('@media (width <= 50vw) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with calc()', async () => {
    expect(await lineWarnings('@media (width <= calc(610px)) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with calc() over two lengths', async () => {
    expect(await lineWarnings('@media (width <= calc(610px + 1px)) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with min()', async () => {
    expect(await lineWarnings('@media (width <= min(610px, 50vw)) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a device feature', async () => {
    expect(await lineWarnings('@media (max-device-width: 610px) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should read a breakpoint written in capitals', async () => {
    expect(await lineWarnings('@media (width <= 610PX) {}')).toEqual([expect.stringContaining('610px is not a named breakpoint')]);
  });

  it('should refuse a breakpoint in rem in a media query, which reads rem at 16px', async () => {
    expect(await lineWarnings('@media (width <= 60rem) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with max-width', async () => {
    expect(await lineWarnings('@media (max-width: 600px) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with inline-size', async () => {
    expect(await lineWarnings('@container (inline-size <= 600px) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should say so when spacing.css can\'t be found', async () => {
    expect(await warningsFor('@media (width <= 600px) {}',
      {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'gone.css')}]})).toEqual([expect.stringContaining('can\'t be found')]);
  });

  it('should read a breakpoint written before its feature', async () => {
    expect(await lineWarnings('@media (600px <= width) {}')).toEqual([]);
  });

  it('should refuse a breakpoint written before its feature that spacing.css does not name', async () => {
    expect(await lineWarnings('@media (610px <= width) {}')).toHaveLength(1);
  });

  it('should read both lines of a range', async () => {
    expect(await lineWarnings('@media (600px < width <= 1100px) {}')).toEqual([]);
  });

  it('should refuse the second line of a range when spacing.css does not name it', async () => {
    expect(await lineWarnings('@media (600px < width <= 1111px) {}')).toHaveLength(1);
  });

  it('should read a breakpoint however its spaces are written', async () => {
    expect(await lineWarnings('@media (width<=610px) {}')).toHaveLength(1);
  });

  it('should refuse a breakpoint spacing.css does not name', async () => {
    expect(await lineWarnings('@media (width <= 610px) {}')).toHaveLength(1);
  });

  it('should accept a breakpoint the sheet lists as its own', async () => {
    expect(await lineWarnings('@container (width >= 92ch) {}', ['92ch'])).toEqual([]);
  });

  it('should hold one sheet\'s own breakpoint against another sheet', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: '@container (width >= 92ch) {}',
      codeFilename: join(import.meta.dirname, '..', '..', 'src', 'b.css'),
      config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing.css'), own: {'src/a.css': ['92ch']}}]}}
    });
    expect(warnings).toHaveLength(1);
  });

  it('should refuse, on spacing.css, an own-lines entry for a sheet that does not exist', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: ':root {}',
      codeFilename: join(fixtures, 'spacing.css'),
      config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing.css'),
        own: {'src/BasePage.css': [], 'src/gone.css': ['92ch']}}]}}
    });
    expect(warnings.map(({text}) => text)).toEqual([expect.stringContaining('src/gone.css has its own breakpoints listed')]);
  });

  it('should refuse, on spacing.css, a named breakpoint it no longer defines in whole px', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: ':root {}',
      codeFilename: join(fixtures, 'spacing-short.css'),
      config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing-short.css')}]}}
    });
    expect(warnings.map(({text}) => text)).toEqual([expect.stringContaining('--phone-on-its-side is a named breakpoint')]);
  });

  it('should refuse an own breakpoint the sheet no longer breaks at', async () => {
    expect(await lineWarnings('@media (width <= 600px) {}', ['92ch'])).toHaveLength(1);
  });
});
