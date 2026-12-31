import {pastMinutes} from '../pastMinutes';

const nothingArrived = 0;
const threeMessagesArrived = 3;
const thirtyMessagesArrived = 30;

describe('the join of the past to the live trades', () => {
  test('counts only the fetched candles the drawing keeps', () => {
    expect(pastMinutes.joined('fetched', 'async-result', threeMessagesArrived).fetchedCount).toBe(4);
  });

  test('a fetched minute the drawing has let go is no longer called dropped', () => {
    const {minutes} = pastMinutes.joined('fetched', 'async-result', thirtyMessagesArrived);

    expect(minutes.filter(({kind}) => kind === 'dropped')).toEqual([]);
  });

  test('says no meeting while there is no live candle to meet', () => {
    expect(pastMinutes.joined('fetched', 'async-result', nothingArrived).meetingSaid).toBe('');
  });
});
