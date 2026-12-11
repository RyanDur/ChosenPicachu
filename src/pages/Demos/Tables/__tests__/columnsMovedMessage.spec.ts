import {columnsMovedMessage} from '../columnsMovedMessage';

describe('the message a frame sends when the reader moves a column', () => {
  test('should be heard with the order it tells', () => {
    const told = columnsMovedMessage.telling('buys,trades,sells,volume,vwap');

    expect(columnsMovedMessage.heard(told).orElse('nothing heard')).toBe('buys,trades,sells,volume,vwap');
  });

  test('should not be heard when the order it tells is not the table’s', () => {
    const told = columnsMovedMessage.telling('buys,buys,sells,volume,vwap');

    expect(columnsMovedMessage.heard(told).orElse('nothing heard')).toBe('nothing heard');
  });
});
