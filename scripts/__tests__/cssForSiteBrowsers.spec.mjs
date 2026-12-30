import {readFileSync} from 'node:fs';
import {maybe} from '@ryandur/sand';
import {describe, expect, it} from 'vitest';
import {customMedia} from '../customMedia.mjs';
import {cssForSiteBrowsers} from '../cssForSiteBrowsers.cjs';

const phone = maybe(/@custom-media --phone ([^;]+);/.exec(readFileSync(customMedia.definedIn, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')))
  .map(([, query]) => query).orElse('');

describe('a frame’s style sheet', () => {
  it('should carry the prefixes the site’s browsers need', () => {
    expect(cssForSiteBrowsers('a.css', '.held { user-select: none }')).toContain('-webkit-user-select: none');
  });

  it('should write out the phone query wherever it reads (--phone)', () => {
    expect(cssForSiteBrowsers('a.css', '@media (--phone) { .held { order: 1 } }'))
      .toContain(`@media ${phone} {`);
  });

  it('should keep the rules inside a query that reads (--phone)', () => {
    expect(cssForSiteBrowsers('a.css', '@media (--phone) { .held { order: 1 } }')).toContain('order: 1');
  });
});
