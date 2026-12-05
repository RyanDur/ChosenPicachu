import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {maybe} from '@ryandur/sand';
import {describe, expect, it} from 'vitest';
import {phoneQuery} from '../../src/page/phoneQuery.ts';
import {practiceDrawings} from '../../src/pages/Practice/drawings/practiceDrawings.ts';

const spacing = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'styles', 'spacing.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');
const phone = maybe(/@custom-media --phone ([^;]+);/.exec(spacing)).map(([, query]) => query).orElse('');
const [upright] = phone.split(', ');
const navInARow = maybe(/--nav-in-a-row:\s*([^;]+);/.exec(spacing)).map(([, breakpoint]) => breakpoint).orElse('');

describe('the phone query a script reads', () => {
  it('should be the --phone spacing.css defines', () => {
    expect(phoneQuery).toEqual(phone);
  });

  it('should hold the drawings’ upright phone to the first query of --phone', () => {
    expect(practiceDrawings.phoneHeldUpright).toEqual(upright);
  });

  it('should hold the drawings’ rail above the header to --nav-in-a-row', () => {
    expect(practiceDrawings.railAboveTheHeader).toEqual(`(width <= ${navInARow})`);
  });
});
