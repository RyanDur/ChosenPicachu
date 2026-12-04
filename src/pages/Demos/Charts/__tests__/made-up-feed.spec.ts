import {coinbase} from '../../Market';
import {madeUpFeed} from '../OpenASocket/made-up-feed';

const everyWayWrong = [...Array(20).keys()].map(madeUpFeed.messageAt);

describe('the made-up feed’s trace', () => {
  test('says a message passed every check exactly when decodeTrade keeps it', () => {
    expect(everyWayWrong.map(message => madeUpFeed.traceOf(message).includes('its numbers are real')))
      .toEqual(everyWayWrong.map(({text}) => coinbase.decodeTrade(text).map(() => true).orElse(false)));
  });
});
