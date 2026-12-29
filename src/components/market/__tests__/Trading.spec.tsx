import {render} from '@testing-library/react';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {Feed, feedIsSubscribed, listeningFeed, paintsAtOnce} from '../__test_support';
import {Trading} from '../Trading';

const needsOf = (feed: Feed) => ({
  exchange: {tradeFeed: feed.url, tradeHistory: '', tradeProduct: 'BTC-USD'},
  paints: paintsAtOnce,
  onTrouble: () => undefined
});

describe('the market a page reads', () => {
  test('should ask for its feed once the page is taken over, and not before', async () => {
    const waiting = await listeningFeed();
    const open = await listeningFeed();
    render(<>
      <PageBuiltAheadOfTime><Trading needs={needsOf(waiting)}/></PageBuiltAheadOfTime>
      <Trading needs={needsOf(open)}/>
    </>);
    await feedIsSubscribed(open);
    expect(waiting.connections()).toBe(0);

    await pageAheadOfTime.isTakenOver();

    await feedIsSubscribed(waiting);
  });
});
