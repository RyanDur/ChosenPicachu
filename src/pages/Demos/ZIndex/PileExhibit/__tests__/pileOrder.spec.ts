import {pileOrder} from '../pileOrder';

describe('the pile’s lines read from the address', () => {
  test('an address naming every card once gives the lines in that order', () => {
    expect(pileOrder.of('third,first,second')).toEqual(['third', 'first', 'second']);
  });

  test('an address missing a card gives the lines in the code’s order', () => {
    expect(pileOrder.of('third,first')).toEqual(['first', 'second', 'third']);
  });

  test('an address naming a card twice gives the lines in the code’s order', () => {
    expect(pileOrder.of('third,first,first')).toEqual(['first', 'second', 'third']);
  });

  test('an address naming a card the pile does not have, beside its three, gives the lines in the code’s order', () => {
    expect(pileOrder.of('third,first,second,fourth')).toEqual(['first', 'second', 'third']);
  });
});

describe('the pile’s lines moved', () => {
  test('a line moved down swaps with the line below it', () => {
    expect(pileOrder.moved(['first', 'second', 'third'], 'first', 'down')).toEqual(['second', 'first', 'third']);
  });

  test('a line moved up swaps with the line above it', () => {
    expect(pileOrder.moved(['first', 'second', 'third'], 'third', 'up')).toEqual(['first', 'third', 'second']);
  });

  test('the first line moved up stays where it is', () => {
    expect(pileOrder.moved(['first', 'second', 'third'], 'first', 'up')).toEqual(['first', 'second', 'third']);
  });

  test('the last line moved down stays where it is', () => {
    expect(pileOrder.moved(['first', 'second', 'third'], 'third', 'down')).toEqual(['first', 'second', 'third']);
  });
});

describe('the pile’s lines written to the address', () => {
  test('lines written to the address read back in the same order', () => {
    expect(pileOrder.of(pileOrder.written(['second', 'third', 'first']))).toEqual(['second', 'third', 'first']);
  });
});
