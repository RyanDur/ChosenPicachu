import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {maybe} from '@ryandur/sand';
import {describe, expect, it} from 'vitest';
import {phoneQuery} from '../../src/page/phoneQuery.ts';
import {windowQueries} from '../../src/page/windowQueries.ts';
import {pictureSizes} from '../../src/pages/Gallery/Image/pictureSizes.ts';

const spacing = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'styles', 'spacing.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const phone = maybe(/@custom-media --phone ([^;]+);/.exec(spacing)).map(([, query]) => query).orElse('');
const customMedia = name => maybe(new RegExp(`@custom-media ${name} ([^;]+);`).exec(spacing)).map(([, query]) => query)
  .orElse('');
const shortHeight = maybe(/@custom-media --narrow-short-window [^;]*\(height <= (\d+px)\);/.exec(spacing))
  .map(([, height]) => height).orElse('');

describe('the window queries a script reads', () => {
  it('should hold the upright phone to --phone-width', () => {
    expect(windowQueries.phoneHeldUpright).toEqual(customMedia('--phone-width'));
  });

  it('should hold the narrow window to --narrow-window', () => {
    expect(windowQueries.narrowWindow).toEqual(customMedia('--narrow-window'));
  });

  it('should hold the short window to the height of --narrow-short-window', () => {
    expect(windowQueries.shortWindow).toEqual(`(height <= ${shortHeight})`);
  });

  it('should hold the window with no gutters to --window-without-gutters', () => {
    expect(windowQueries.noGutters).toEqual(customMedia('--window-without-gutters'));
  });
});

describe('the phone query a script reads', () => {
  it('should be the --phone spacing.css defines', () => {
    expect(phoneQuery).toEqual(phone);
  });
});

describe('the picture sizes a sizes attribute reads', () => {
  it('should ask the gallery its narrow short window first', () => {
    expect(pictureSizes.inTheGallery.startsWith(`${windowQueries.narrowWindow} and ${windowQueries.shortWindow} 50vw, `))
      .toBe(true);
  });

  it('should ask the gallery its narrow window', () => {
    expect(pictureSizes.inTheGallery).toContain(`, ${windowQueries.narrowWindow} 100vw`);
  });

  it('should ask the gallery its two columns where there are no gutters', () => {
    expect(pictureSizes.inTheGallery).toContain(`${windowQueries.noGutters} 50vw`);
  });

  it('should ask a piece on its own page its narrow window', () => {
    expect(pictureSizes.onItsOwnPage).toContain(`${windowQueries.narrowWindow} 100vw`);
  });
});
