import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {maybe} from '@ryandur/sand';
import {describe, expect, it} from 'vitest';
import {phoneQuery} from '../../src/page/phoneQuery.ts';
import {practiceDrawings} from '../../src/pages/Practice/drawings/practiceDrawings.ts';
import {pictureSizes} from '../../src/pages/Gallery/Image/pictureSizes.ts';

const spacing = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'styles', 'spacing.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const phone = maybe(/@custom-media --phone ([^;]+);/.exec(spacing)).map(([, query]) => query).orElse('');
const [upright] = phone.split(', ');
const narrowWindow = maybe(/@custom-media --narrow-window ([^;]+);/.exec(spacing)).map(([, query]) => query).orElse('');
const narrowWidth = maybe(/\(width <= ([\d.]+em)\)/.exec(narrowWindow)).map(([, width]) => width).orElse('');
const shortHeight = maybe(/@custom-media --narrow-short-window [^;]*\(height <= (\d+px)\);/.exec(spacing))
  .map(([, height]) => height).orElse('');
const noGutters = maybe(/--no-gutters: ([\d.]+em);/.exec(spacing)).map(([, width]) => width).orElse('');

describe('the phone query a script reads', () => {
  it('should be the --phone spacing.css defines', () => {
    expect(phoneQuery).toEqual(phone);
  });

  it('should hold the drawings’ upright phone to the first query of --phone', () => {
    expect(practiceDrawings.phoneHeldUpright).toEqual(upright);
  });

  it('should hold the drawings’ rail above the header to --narrow-window', () => {
    expect(practiceDrawings.railAboveTheHeader).toEqual(narrowWindow);
  });
});

describe('the picture sizes a sizes attribute reads', () => {
  it('should ask the gallery its narrow window at the width of --narrow-window', () => {
    expect(pictureSizes.inTheGallery).toContain(`(max-width: ${narrowWidth}) 100vw`);
  });

  it('should ask the gallery its short window at the height of --narrow-short-window', () => {
    expect(pictureSizes.inTheGallery).toContain(`(max-height: ${shortHeight}) 50vw`);
  });

  it('should ask the gallery its two columns at --no-gutters', () => {
    expect(pictureSizes.inTheGallery).toContain(`(max-width: ${noGutters}) 50vw`);
  });

  it('should ask a piece on its own page its narrow window at the width of --narrow-window', () => {
    expect(pictureSizes.onItsOwnPage).toContain(`(max-width: ${narrowWidth}) 100vw`);
  });
});
