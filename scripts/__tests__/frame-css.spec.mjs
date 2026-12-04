import {describe, expect, it} from 'vitest';
import {forTheSiteBrowsers} from '../frame-css.cjs';

describe('a frame’s style sheet', () => {
  it('should carry the prefixes the site’s browsers need', () => {
    expect(forTheSiteBrowsers('a.css', '.held { user-select: none }')).toContain('-webkit-user-select: none');
  });
});
