import {fibs} from '../index';

describe('a deck', () => {
  it('should never deal the same card twice in a row, even across a reshuffle', () => {
    const deal = fibs.seeded('two cards').decked(['first', 'second']);

    const dealt = Array.from({length: 200}, deal);

    expect(dealt.filter((card, at) => card === dealt[at - 1])).toEqual([]);
  });
});
