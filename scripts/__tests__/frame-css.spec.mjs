import {describe, expect, it} from 'vitest';
import {forTheSiteBrowsers} from '../frame-css.cjs';

describe('a frame’s style sheet', () => {
  it('should carry the prefixes the site’s browsers need', () => {
    expect(forTheSiteBrowsers('a.css', '.held { user-select: none }')).toContain('-webkit-user-select: none');
  });

  it('should write out the phone query wherever it reads (--phone)', () => {
    expect(forTheSiteBrowsers('a.css', '@media (--phone) { .held { order: 1 } }'))
      .toContain('@media (width <= 600px), (width <= 1100px) and (height <= 600px)');
  });

  it('should keep the rules inside a query that reads (--phone)', () => {
    expect(forTheSiteBrowsers('a.css', '@media (--phone) { .held { order: 1 } }')).toContain('order: 1');
  });
});
