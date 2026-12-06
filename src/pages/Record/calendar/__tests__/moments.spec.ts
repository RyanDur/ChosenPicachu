import {moments} from '../moments';

describe('the moments’ dates', () => {
  test('should write a moment known by its year alone as that year', () => {
    expect(moments.isoDateOf({kind: 'year', year: '1998'})).toBe('1998');
  });
});
