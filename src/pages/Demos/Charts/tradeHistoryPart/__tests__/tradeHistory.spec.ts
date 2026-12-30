import {tradeHistory} from '../tradeHistory';

const threeMessagesArrived = 3;
const thirtyMessagesArrived = 30;

describe('the join of the past to the live trades', () => {
  test('counts only the fetched candles the drawing keeps', () => {
    expect(tradeHistory.joined('fetched', 'async-result', threeMessagesArrived).fetchedCount).toBe(4);
  });

  test('a fetched minute the drawing has let go is no longer called dropped', () => {
    const {minutes} = tradeHistory.joined('fetched', 'async-result', thirtyMessagesArrived);

    expect(minutes.filter(({kind}) => kind === 'dropped')).toEqual([]);
  });
});
