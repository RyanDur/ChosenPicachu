import {chosenColumns} from '../chosenColumns';
import {choicesMessage} from '../choicesMessage';

describe('the column order a frame hears in the reader’s choices', () => {
  test('should be the order the choices carry', () => {
    const told = choicesMessage.telling({widths: 'sized', numbers: 'market', columns: 'vwap,trades,buys,sells,volume'});

    expect(chosenColumns.heard(told).orElse('nothing heard')).toBe('vwap,trades,buys,sells,volume');
  });

  test('should not be heard when the order the choices carry is not the table’s', () => {
    const told = choicesMessage.telling({widths: 'sized', numbers: 'market', columns: 'vwap,vwap,buys,sells,volume'});

    expect(chosenColumns.heard(told).orElse('nothing heard')).toBe('nothing heard');
  });
});
