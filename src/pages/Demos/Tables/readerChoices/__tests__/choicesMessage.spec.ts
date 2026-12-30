import {choicesMessage} from '../choicesMessage';

describe('the reader’s choices a frame hears', () => {
  test('should be heard with only the widths and the numbers, for a table whose columns never move', () => {
    const told = choicesMessage.telling({widths: 'dealt', numbers: 'set-2'});

    expect(choicesMessage.heard(told).orElse({widths: 'sized', numbers: 'market'})).toEqual({widths: 'dealt', numbers: 'set-2'});
  });

  test('should carry the measure the address orders the rows by', () => {
    const told = choicesMessage.telling({widths: 'sized', numbers: 'market', ordered: 'volume,descending'});

    expect(choicesMessage.heard(told).map(({ordered}) => ordered).orNull()).toBe('volume,descending');
  });

  test('should be heard with an ordering the table refuses, which only the ordered frame reads', () => {
    const told = {type: 'readerChose', chose: {widths: 'sized', numbers: 'market', ordered: 'lookback,descending'}};

    expect(choicesMessage.heard(told).map(({widths}) => widths).orNull()).toBe('sized');
  });
});
