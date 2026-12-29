import {lines} from '../lines';

const carved = ['.second.sticky {', '    position: sticky;', '    top: 0;', '    position: sticky;', '}'].map(lines.plain);

describe('a line marked at an anchor', () => {
  test('marks the first line holding the anchor', () => {
    const marked = lines.markedAt(carved, 'position: sticky;');

    expect(marked.flatMap(({marked: isMarked}, at) => isMarked === true ? [at] : [])).toEqual([1]);
  });

  test('leaves every other line as it was', () => {
    const marked = lines.markedAt(carved, 'position: sticky;');

    expect(marked.filter((_, at) => at !== 1)).toEqual(carved.filter((_, at) => at !== 1));
  });

  test('refuses an anchor no line holds', () => {
    expect(() => lines.markedAt(carved, 'position: fixed;')).toThrow('no carved line holds "position: fixed;"');
  });
});
