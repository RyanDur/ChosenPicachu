import {describe, expect, it} from 'vitest';
import {customMedia} from '../customMedia.mjs';

describe('a sheet’s custom media', () => {
  it('should bring nothing of spacing.css into a sheet but the queries it reads', () => {
    expect(customMedia.expanded('a.css', '.held { order: 1 }')).toBe('.held { order: 1 }');
  });
});
