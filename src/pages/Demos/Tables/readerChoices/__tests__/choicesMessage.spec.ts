import {choicesMessage} from '../choicesMessage';

describe('the reader’s choices a frame hears', () => {
  test('should be heard with only the widths and the numbers, for a table whose columns never move', () => {
    const message = choicesMessage.telling({widths: 'dealt', numbers: 'set-2'});

    expect(choicesMessage.heard(message).orElse({widths: 'sized', numbers: 'market'})).toEqual({widths: 'dealt', numbers: 'set-2'});
  });

  test('should carry the measure the address orders the rows by', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', ordered: 'volume,descending'});

    expect(choicesMessage.heard(message).map(({ordered}) => ordered).orNull()).toBe('volume,descending');
  });

  test('should be heard with an ordering the table refuses, which only the ordered frame reads', () => {
    const message = {type: 'readerChose', chose: {widths: 'sized', numbers: 'market', ordered: 'lookback,descending'}};

    expect(choicesMessage.heard(message).map(({widths}) => widths).orNull()).toBe('sized');
  });
});
