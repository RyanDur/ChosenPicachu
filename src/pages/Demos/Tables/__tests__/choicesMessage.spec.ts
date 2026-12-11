import {choicesMessage} from '../choicesMessage';

describe('the reader’s choices a frame hears', () => {
  test('should be heard with only the widths and the numbers, for a table whose columns never move', () => {
    const told = choicesMessage.telling({widths: 'dealt', numbers: 'set-2'});

    expect(choicesMessage.heard(told).orElse({widths: 'sized', numbers: 'market'})).toEqual({widths: 'dealt', numbers: 'set-2'});
  });
});
