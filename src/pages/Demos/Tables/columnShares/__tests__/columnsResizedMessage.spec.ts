import {columnsResizedMessage} from '../columnsResizedMessage';

const shares = 'lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:10,change:16.3';

describe('the message a frame sends when the reader resizes a column', () => {
  test('should be heard with the shares it tells', () => {
    expect(columnsResizedMessage.heard(columnsResizedMessage.telling(shares)).orElse('nothing heard')).toBe(shares);
  });

  test('should not be heard when the shares it tells do not fill the table', () => {
    const message = columnsResizedMessage.telling('lookback:30.4,trades:10.1');

    expect(columnsResizedMessage.heard(message).orElse('nothing heard')).toBe('nothing heard');
  });
});
