import {chosenShares} from '../chosenShares';
import {choicesMessage} from '../../readerChoices';
import {sharesForgottenMessage} from '../sharesForgottenMessage';

const shares = 'lookback:30.4,trades:10.1,buys:10.1,sells:10.1,volume:13,vwap:8,change:18.3';

describe('the shares a frame hears from the page', () => {
  test('should be the shares the reader’s choices carry', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', shares});

    expect(chosenShares.heard(message).orElse('nothing heard')).toBe(shares);
  });

  test('should not be heard when the shares the choices carry do not fill the table', () => {
    const message = choicesMessage.telling({widths: 'sized', numbers: 'market', shares: 'lookback:30.4,vwap:8'});

    expect(chosenShares.heard(message).orElse('nothing heard')).toBe('nothing heard');
  });

  test('should be the shares told alone, as on Back or Forward', () => {
    expect(chosenShares.heard(chosenShares.telling(shares)).orElse('nothing heard')).toBe(shares);
  });

  test('should tell no widths or numbers when told alone, so the frame keeps its own until the page draws', () => {
    expect(choicesMessage.heard(chosenShares.telling(shares)).isNothing).toBe(true);
  });

  test('should be forgotten when Back or Forward lands where the address holds none', () => {
    expect(sharesForgottenMessage.heard(sharesForgottenMessage.telling())).toBe(true);
  });

  test('should not be forgotten on any other message', () => {
    expect(sharesForgottenMessage.heard(chosenShares.telling(shares))).toBe(false);
  });
});
