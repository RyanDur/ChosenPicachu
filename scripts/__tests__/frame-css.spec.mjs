import {readFileSync} from 'node:fs';
import {maybe} from '@ryandur/sand';
import {describe, expect, it} from 'vitest';
import {customMedia} from '../customMedia.mjs';
import {forTheSiteBrowsers} from '../frame-css.cjs';

const phone = maybe(/@custom-media --phone ([^;]+);/.exec(readFileSync(customMedia.definedIn, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')))
  .map(([, query]) => query).orElse('');

describe('a frame’s style sheet', () => {
  it('should carry the prefixes the site’s browsers need', () => {
    expect(forTheSiteBrowsers('a.css', '.held { user-select: none }')).toContain('-webkit-user-select: none');
  });

  it('should write out the phone query wherever it reads (--phone)', () => {
    expect(forTheSiteBrowsers('a.css', '@media (--phone) { .held { order: 1 } }'))
      .toContain(`@media ${phone} {`);
  });

  it('should keep the rules inside a query that reads (--phone)', () => {
    expect(forTheSiteBrowsers('a.css', '@media (--phone) { .held { order: 1 } }')).toContain('order: 1');
  });

  it('should carry nothing of spacing.css but the queries it reads', () => {
    expect(customMedia.expanded('a.css', '.held { order: 1 }')).toBe('.held { order: 1 }');
  });
});
