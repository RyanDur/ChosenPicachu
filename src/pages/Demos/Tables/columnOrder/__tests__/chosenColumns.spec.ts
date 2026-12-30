import {chosenColumns} from '../chosenColumns';
import {choicesMessage} from '../../readerChoices';

describe('the column order a frame hears in the reader’s choices', () => {
  test('should be the order the choices carry', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', columns: 'vwap,trades,buys,sells,volume'});

    expect(chosenColumns.heard(message).orElse('nothing heard')).toBe('vwap,trades,buys,sells,volume');
  });

  test('should not be heard when the order the choices carry is not the table’s', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', columns: 'vwap,vwap,buys,sells,volume'});

    expect(chosenColumns.heard(message).orElse('nothing heard')).toBe('nothing heard');
  });

  test('should be the order told alone, as on Back or Forward', () => {
    expect(chosenColumns.heard(chosenColumns.telling('vwap,trades,buys,sells,volume')).orElse('nothing heard'))
      .toBe('vwap,trades,buys,sells,volume');
  });

  test('should tell no widths or numbers when told alone, so the frame keeps its own until the page draws', () => {
    expect(choicesMessage.heard(chosenColumns.telling('vwap,trades,buys,sells,volume')).isNothing).toBe(true);
  });
});
