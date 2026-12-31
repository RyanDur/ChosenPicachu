import {join} from 'node:path';
import stylelint from 'stylelint';
import {describe, expect, it} from 'vitest';
import {namedBreakpointsPlugin} from '../lint/media/index.mjs';

const fixtures = join(import.meta.dirname, 'fixtures', 'media');

const warningsFor = async (code, rules) => {
  const {results: [{warnings}]} = await stylelint.lint({
    code,
    codeFilename: join(import.meta.dirname, '..', '..', 'src', 'a.css'),
    config: {plugins: [namedBreakpointsPlugin], rules}
  });
  return warnings.map(({text}) => text);
};

const spacingNamedWarnings = async spacingFile => {
  const {results: [{warnings}]} = await stylelint.lint({
    code: ':root {}',
    codeFilename: join(fixtures, spacingFile),
    config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {
      breakpointsFrom: join(fixtures, spacingFile)
    }]}}
  });
  return warnings.map(({text}) => text);
};

const lineWarnings = (code, own = []) =>
  warningsFor(code, {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing.css'), own: {'src/a.css': own}}]});

const nestedWarnings = code =>
  warningsFor(code, {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing-nested.css')}]});

describe('chosen/named-breakpoints', () => {
  it('should accept a query that breaks at a named breakpoint', async () => {
    expect(await lineWarnings('@media (width <= 37.5em) {}')).toEqual([]);
  });

  it('should read a breakpoint in rem at the root\'s 10px', async () => {
    expect(await lineWarnings('@container (width <= 110rem) {}')).toEqual([]);
  });

  it('should read a breakpoint in rem at the root\'s 10px when spacing.css doesn\'t name it', async () => {
    expect(await lineWarnings('@container (width <= 61rem) {}')).toEqual([expect.stringContaining('610px is not a named breakpoint')]);
  });

  it('should read a container query\'s calc() of a px and a rem length as their sum at the root\'s 10px', async () => {
    expect(await lineWarnings('@container (width >= calc(480px + 12rem)) {}')).toEqual([]);
  });

  it('should hold a container query\'s calc() to the named breakpoints by its sum', async () => {
    expect(await lineWarnings('@container (width >= calc(480px + 37.4rem)) {}'))
      .toEqual([expect.stringContaining('854px is not a named breakpoint')]);
  });

  it('should read a container query\'s calc() on height', async () => {
    expect(await lineWarnings('@container (height <= calc(480px + 12rem)) {}')).toEqual([]);
  });

  it('should read a container query\'s calc() on the less-than side', async () => {
    expect(await lineWarnings('@container (width < calc(480px + 12rem)) {}')).toEqual([]);
  });

  it('should refuse a calc() in a media query, which reads rem at 16px', async () => {
    expect(await lineWarnings('@media (width >= calc(480px + 12rem)) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a media query\'s calc() of a px and an em length that the sheet doesn\'t list', async () => {
    expect(await lineWarnings('@media (width >= calc(496px + 26em)) {}'))
      .toEqual([expect.stringContaining('496px + 26em is not a named breakpoint')]);
  });

  it('should accept a media query\'s calc() of a px and an em length that the sheet lists', async () => {
    expect(await lineWarnings('@media (width >= calc(496px + 26em)) {}', ['496px + 26em'])).toEqual([]);
  });

  it('should refuse a media query\'s calc() on height', async () => {
    expect(await lineWarnings('@media (height >= calc(496px + 26em)) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a calc() of three lengths', async () => {
    expect(await lineWarnings('@container (width >= calc(400px + 8rem + 12rem)) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a calc() with a length in em', async () => {
    expect(await lineWarnings('@container (width >= calc(480px + 12em)) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint in px in a media query, and say it in em', async () => {
    expect(await lineWarnings('@media (width <= 600px) {}'))
      .toEqual([expect.stringMatching(/^\(width <= 600px\) .*write \(width <= 37\.5em\)/)]);
  });

  it('should refuse both lines of a range in px in a media query', async () => {
    expect(await lineWarnings('@media (600px < width <= 1100px) {}'))
      .toEqual([expect.stringContaining('write (37.5em < width <= 68.75em)')]);
  });

  it('should accept a height in px that spacing.css names', async () => {
    expect(await lineWarnings('@media (height <= 600px) {}')).toEqual([]);
  });

  it('should refuse a height in em in a media query, and say it in px', async () => {
    expect(await lineWarnings('@media (height <= 37.5em) {}'))
      .toEqual([expect.stringMatching(/^\(height <= 37\.5em\) .*write \(height <= 600px\)/)]);
  });

  it('should accept in em the one height spacing.css names in the reader’s lines', async () => {
    expect(await lineWarnings('@media (height <= 14em) {}')).toEqual([]);
  });

  it('should refuse any other height in em beside it', async () => {
    expect(await lineWarnings('@media (14em < height <= 37.5em) {}'))
      .toEqual([expect.stringContaining('write (14em < height <= 600px)')]);
  });

  it('should accept a range from the height named in lines to a height named in px', async () => {
    expect(await lineWarnings('@media (14em < height <= 600px) {}')).toEqual([]);
  });

  it('should name the unit of the height it refuses beside the one named in lines', async () => {
    expect(await lineWarnings('@media (14em < height <= 30ch) {}')).toEqual([expect.stringContaining('is in ch')]);
  });

  it('should refuse a width at the height named in lines', async () => {
    expect(await lineWarnings('@media (width <= 14em) {}')).toEqual([expect.stringContaining('14em is not a named breakpoint')]);
  });

  it('should refuse a height in ch in a media query', async () => {
    expect(await lineWarnings('@media (height <= 30ch) {}', ['30ch'])).toEqual([expect.stringMatching(/30ch\) is in ch.*write it in px\b/)]);
  });

  it('should refuse a width in ch in a media query, though the sheet lists it', async () => {
    expect(await lineWarnings('@media (width < 60ch) {}', ['60ch']))
      .toEqual([expect.stringMatching(/60ch\) is in ch.*write it in em\b/)]);
  });

  it('should name the stray bound of a range whose other bound is in px, in the same run', async () => {
    expect(await lineWarnings('@media (38em < width <= 1100px) {}')).toEqual([
      expect.stringContaining('write (38em < width <= 68.75em)'),
      expect.stringContaining('38em is not a named breakpoint')
    ]);
  });

  it('should name what a breakpoint in px becomes in em when spacing.css does not name it', async () => {
    expect(await lineWarnings('@media (width <= 1000px) {}')).toEqual([
      expect.stringContaining('write (width <= 62.5em)'),
      expect.stringContaining('62.5em is not a named breakpoint')
    ]);
  });

  it('should refuse a height in px that spacing.css does not name', async () => {
    expect(await lineWarnings('@media (height <= 610px) {}')).toEqual([expect.stringContaining('610px is not a named breakpoint')]);
  });

  it('should refuse a height that spacing.css names only as a width', async () => {
    expect(await lineWarnings('@container (height <= 1100px) {}')).toEqual([expect.stringContaining('1100px is not a named breakpoint')]);
  });

  it('should refuse px in an import\'s media list', async () => {
    expect(await lineWarnings('@import url(x.css) (width <= 600px);')).toEqual([expect.stringContaining('write (width <= 37.5em)')]);
  });

  it('should read a breakpoint in px in a container query', async () => {
    expect(await lineWarnings('@container (width <= 600px) {}')).toEqual([]);
  });

  it('should accept a container query\'s height at a breakpoint only a height names', async () => {
    expect(await lineWarnings('@container (height <= 500px) {}')).toEqual([]);
  });

  it('should read a height written after its breakpoint', async () => {
    expect(await lineWarnings('@media (500px >= height) {}')).toEqual([]);
  });

  it('should refuse a container query\'s width at a breakpoint only a height names', async () => {
    expect(await lineWarnings('@container (width <= 500px) {}')).toEqual([expect.stringContaining('500px is not a named breakpoint')]);
  });

  it('should refuse a container query in em that only a media query names, and say it in px or rem', async () => {
    expect(await lineWarnings('@container (width <= 37.5em) {}'))
      .toEqual([expect.stringMatching(/^37\.5em is named for a media query.*container's own text.*write it in px or rem, as 600px\b/)]);
  });

  it('should read a breakpoint in em', async () => {
    expect(await lineWarnings('@container (width < 14em) {}', ['14em'])).toEqual([]);
  });

  it('should hold a breakpoint in em in a media query to the sheet\'s own breakpoints', async () => {
    expect(await lineWarnings('@media (width < 17em) {}', ['17em'])).toEqual([]);
  });

  it('should refuse a breakpoint written with =', async () => {
    expect(await lineWarnings('@media (width = 38.125em) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint in a unit it can\'t read', async () => {
    expect(await lineWarnings('@media (width <= 50vw) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with calc()', async () => {
    expect(await lineWarnings('@media (width <= calc(38.125em)) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with calc() over two lengths', async () => {
    expect(await lineWarnings('@media (width <= calc(38.125em + 1em)) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with min()', async () => {
    expect(await lineWarnings('@media (width <= min(38.125em, 50vw)) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with nested functions', async () => {
    expect(await lineWarnings('@media (width <= max(37.5em, min(50vw, 56.25em))) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should leave alone a style query whose property names a size', async () => {
    expect(await lineWarnings('@container style(--layout-width: wide) {}')).toEqual([]);
  });

  it('should refuse a breakpoint it can\'t read only once', async () => {
    expect(await lineWarnings('@media (width = 60rem) {}')).toHaveLength(1);
  });

  it('should read a breakpoint inside not', async () => {
    expect(await lineWarnings('@media not (width <= 38.125em) {}')).toEqual([expect.stringContaining('38.125em is not a named breakpoint')]);
  });

  it('should read each breakpoint of a grouped condition', async () => {
    expect(await lineWarnings('@media ((38.125em < width) or (height < 600px)) {}'))
      .toEqual([expect.stringContaining('38.125em is not a named breakpoint')]);
  });

  it('should refuse a breakpoint in rem that isn\'t whole px', async () => {
    expect(await lineWarnings('@container (width <= 60.04rem) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should read the media list of an import', async () => {
    expect(await lineWarnings('@import url(x.css) (width <= 38.125em);')).toEqual([expect.stringContaining('38.125em is not a named breakpoint')]);
  });

  it('should leave alone an import whose file is named for a size', async () => {
    expect(await lineWarnings('@import url(height.css);')).toEqual([]);
  });

  it('should leave alone an import\'s supports condition', async () => {
    expect(await lineWarnings('@import url(x.css) supports(width: 1px);')).toEqual([]);
  });

  it('should refuse rem in a media query written in capitals', async () => {
    expect(await lineWarnings('@MEDIA (width <= 60rem) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse rem in an import\'s media list', async () => {
    expect(await lineWarnings('@import url(x.css) (width <= 60rem);')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should read a media query written in capitals', async () => {
    expect(await lineWarnings('@MEDIA (width <= 38.125em) {}')).toEqual([expect.stringContaining('38.125em is not a named breakpoint')]);
  });

  it('should refuse a device feature', async () => {
    expect(await lineWarnings('@media (max-device-width: 38.125em) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should read a breakpoint written in capitals', async () => {
    expect(await lineWarnings('@media (width <= 38.125EM) {}')).toEqual([expect.stringContaining('38.125em is not a named breakpoint')]);
  });

  it('should name the em for a width written in capital px', async () => {
    expect(await lineWarnings('@media (width <= 600PX) {}')).toEqual([expect.stringContaining('write (width <= 37.5em)')]);
  });

  it('should refuse a breakpoint in rem in a media query, which reads rem at 16px', async () => {
    expect(await lineWarnings('@media (width <= 60rem) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with max-width', async () => {
    expect(await lineWarnings('@media (max-width: 37.5em) {}')).toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should refuse a breakpoint written with inline-size', async () => {
    expect(await lineWarnings('@container (inline-size <= 600px) {}'))
      .toEqual([expect.stringContaining('a way this rule can\'t read')]);
  });

  it('should say so when spacing.css can\'t be found', async () => {
    expect(await warningsFor('@media (width <= 37.5em) {}',
      {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'gone.css')}]})).toEqual([expect.stringContaining('can\'t be found')]);
  });

  it('should read a breakpoint written before its feature', async () => {
    expect(await lineWarnings('@media (37.5em <= width) {}')).toEqual([]);
  });

  it('should refuse a breakpoint written before its feature that spacing.css does not name', async () => {
    expect(await lineWarnings('@media (38.125em <= width) {}')).toHaveLength(1);
  });

  it('should read both lines of a range', async () => {
    expect(await lineWarnings('@media (37.5em < width <= 68.75em) {}')).toEqual([]);
  });

  it('should refuse the second line of a range when spacing.css does not name it', async () => {
    expect(await lineWarnings('@media (37.5em < width <= 69.4375em) {}')).toHaveLength(1);
  });

  it('should read a breakpoint however its spaces are written', async () => {
    expect(await lineWarnings('@media (width<=38.125em) {}')).toHaveLength(1);
  });

  it('should refuse a breakpoint spacing.css does not name', async () => {
    expect(await lineWarnings('@media (width <= 38.125em) {}')).toHaveLength(1);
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
        own: {'scripts/__tests__/fixtures/media/spacing.css': [], 'src/gone.css': ['92ch']}}]}}
    });
    expect(warnings.map(({text}) => text)).toEqual([expect.stringContaining('src/gone.css has its own breakpoints listed')]);
  });

  it('should refuse, on spacing.css, a named breakpoint it no longer defines', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: ':root {}',
      codeFilename: join(fixtures, 'spacing-short.css'),
      config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing-short.css')}]}}
    });
    expect(warnings.map(({text}) => text)).toEqual([expect.stringContaining('--phone-on-its-side is a named breakpoint')]);
  });

  it('should refuse, on spacing.css, a named width in px, a named height in em and a height named in lines in px', async () => {
    expect(await spacingNamedWarnings('spacing-other-unit.css')).toEqual([
      expect.stringMatching(/^--phone-held-upright .*no longer defines it in em/),
      expect.stringMatching(/^--phone-on-its-side .*no longer defines it in px/),
      expect.stringMatching(/^--room-for-a-few-lines .*no longer defines it in em/)
    ]);
  });

  it('should ask only for the unit of an own breakpoint a media query writes in px', async () => {
    expect(await lineWarnings('@media (width < 870px) {}', ['870px'])).toEqual([expect.stringContaining('870px) is in px')]);
  });

  it('should ask for an own breakpoint listed in px to be listed in em as well', async () => {
    expect(await lineWarnings('@media (width < 870px) {}', ['870px']))
      .toEqual([expect.stringContaining('list it as 54.375em in stylelint.config.cjs')]);
  });

  it('should keep an own breakpoint listed in em that a media query writes in px', async () => {
    expect(await lineWarnings('@media (width > 1000px) {}', ['62.5em'])).toEqual([expect.stringContaining('1000px) is in px')]);
  });

  it('should keep an own breakpoint listed in px that a media query\'s height writes in em', async () => {
    expect(await lineWarnings('@media (height <= 30em) {}', ['480px'])).toEqual([expect.stringContaining('30em) is in em')]);
  });

  it('should refuse an own breakpoint the sheet no longer breaks at', async () => {
    expect(await lineWarnings('@media (width <= 37.5em) {}', ['92ch'])).toHaveLength(1);
  });

  it('should accept a query that reads a custom media spacing.css defines', async () => {
    expect(await lineWarnings('@media (--phone), (pointer: coarse) {}')).toEqual([]);
  });

  it('should refuse a custom media spacing.css doesn\'t define', async () => {
    expect(await lineWarnings('@media (--tablet) {}')).toEqual([expect.stringContaining('--tablet is not a custom media spacing.css defines')]);
  });

  it('should refuse a query that writes out a custom media spacing.css defines', async () => {
    expect(await lineWarnings('@media (width <= 37.5em), (width <= 68.75em) and (height <= 600px) {}'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should refuse a query that writes out a custom media among other queries, however its spaces are written', async () => {
    expect(await lineWarnings('@media (pointer: coarse),(width<=37.5em), (width <= 68.75em) and (height <= 600px) {}'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should refuse a query that writes out a custom media with its conditions in another order', async () => {
    expect(await lineWarnings('@media (width <= 37.5em), (height <= 600px) and (width <= 68.75em) {}'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should refuse an import whose media list writes out a custom media spacing.css defines', async () => {
    expect(await lineWarnings('@import url(x.css) (width <= 37.5em), (width <= 68.75em) and (height <= 600px);'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should refuse a query that writes out the name a custom media reads', async () => {
    expect(await nestedWarnings('@media (width <= 68.75em) and (height <= 600px) and (orientation: landscape) {}'))
      .toEqual([expect.stringContaining('write (--low-sideways) in its place')]);
  });

  it('should refuse a query that writes out a custom media through another name', async () => {
    expect(await nestedWarnings('@media (--low-window) and (--sideways-window) {}'))
      .toEqual([expect.stringContaining('write (--low-sideways) in its place')]);
  });

  it('should refuse a list written out for a custom media that adds a condition to a list', async () => {
    expect(await nestedWarnings('@media (width <= 37.5em) and (orientation: landscape), '
      + '(width <= 68.75em) and (height <= 600px) and (orientation: landscape) {}'))
      .toEqual([expect.stringContaining('write (--phone-sideways) in its place')]);
  });

  it('should leave alone a list that adds the condition to its last query only', async () => {
    expect(await nestedWarnings('@media (width <= 37.5em), (width <= 68.75em) and (height <= 600px) and (pointer: coarse) {}'))
      .toEqual([]);
  });

  it('should name only the whole list when a query writes out a list that holds another name', async () => {
    expect(await nestedWarnings('@media (width <= 37.5em), (width <= 68.75em) and (height <= 600px) {}'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should refuse a list that writes out part of a custom media and names the rest', async () => {
    expect(await nestedWarnings('@media (width <= 37.5em), (--low-window) {}'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should refuse a written-out copy beside the name it copies', async () => {
    expect(await nestedWarnings('@media (--sideways-window), (orientation: landscape) {}'))
      .toEqual([expect.stringContaining('write (--sideways-window) in its place')]);
  });

  it('should refuse a written-out part of a name beside that name', async () => {
    expect(await nestedWarnings('@media (--phone), (width <= 68.75em) and (height <= 600px) {}'))
      .toEqual([expect.stringContaining('write (--phone) in its place')]);
  });

  it('should accept a name whose list holds another name', async () => {
    expect(await nestedWarnings('@media (--phone), (pointer: coarse) {}')).toEqual([]);
  });

  it('should accept a query on a name whose list only partly stands for another name', async () => {
    expect(await nestedWarnings('@media (--sideways-either-way) and (height <= 600px) {}')).toEqual([]);
  });

  it('should still answer when two custom media are defined through each other', async () => {
    expect(await nestedWarnings('@media (--looped) {}')).toEqual([]);
  });

  it('should accept a name that is defined through another name', async () => {
    expect(await nestedWarnings('@media (--phone-sideways) {}')).toEqual([]);
  });

  it('should refuse a custom media defined outside spacing.css', async () => {
    expect(await lineWarnings('@custom-media --phone (width <= 68.75em);'))
      .toEqual([expect.stringContaining('--phone is defined outside spacing.css')]);
  });

  it('should leave alone a query that adds a condition to a custom media\'s query', async () => {
    expect(await lineWarnings('@media (width <= 37.5em), (width <= 68.75em) and (height <= 600px) and (pointer: coarse) {}')).toEqual([]);
  });

  it('should leave alone a query that writes only part of a custom media', async () => {
    expect(await lineWarnings('@media (width <= 68.75em) and (height <= 600px) {}')).toEqual([]);
  });

  it('should refuse, on spacing.css, a custom media in px', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: '@custom-media --phone (width <= 600px);',
      codeFilename: join(fixtures, 'spacing.css'),
      config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing.css')}]}}
    });
    expect(warnings.map(({text}) => text)).toEqual([expect.stringContaining('write (width <= 37.5em)')]);
  });

  it('should refuse, on spacing.css, a custom media that breaks where spacing.css names no breakpoint', async () => {
    const {results: [{warnings}]} = await stylelint.lint({
      code: '@custom-media --phone (width <= 38.125em);',
      codeFilename: join(fixtures, 'spacing.css'),
      config: {plugins: [namedBreakpointsPlugin], rules: {'chosen/named-breakpoints': [true, {breakpointsFrom: join(fixtures, 'spacing.css')}]}}
    });
    expect(warnings.map(({text}) => text)).toEqual([expect.stringContaining('38.125em is not a named breakpoint')]);
  });

  it('should refuse a custom media spacing.css doesn\'t define, written with spaces inside its parentheses', async () => {
    expect(await lineWarnings('@media ( --tablet ) {}')).toEqual([expect.stringContaining('--tablet is not a custom media spacing.css defines')]);
  });

  it('should not count, on spacing.css, a named breakpoint that is commented out or part of a longer name', async () => {
    expect(await spacingNamedWarnings('spacing-shadowed.css')).toEqual([expect.stringContaining('--phone-on-its-side is a named breakpoint')]);
  });
});
