import {pileLines} from '../pile-lines';

describe('the pile’s lines read from the address', () => {
  test('an address naming every card once gives the lines in that order', () => {
    expect(pileLines.of('third,first,second')).toEqual(['third', 'first', 'second']);
  });

  test('an address missing a card gives the lines in the code’s order', () => {
    expect(pileLines.of('third,first')).toEqual(['first', 'second', 'third']);
  });

  test('an address naming a card twice gives the lines in the code’s order', () => {
    expect(pileLines.of('third,first,first')).toEqual(['first', 'second', 'third']);
  });

  test('an address naming a card the pile does not have, beside its three, gives the lines in the code’s order', () => {
    expect(pileLines.of('third,first,second,fourth')).toEqual(['first', 'second', 'third']);
  });
});
