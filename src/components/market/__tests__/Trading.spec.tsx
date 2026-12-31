import {render} from '@testing-library/react';
import {pageTakeover} from '@__test_support/pageTakeover';
import {PrerenderedPage} from '@__test_support/PrerenderedPage';
import {Feed, standInFeed, instantPaints} from '../__test_support';
import {Trading} from '../Trading';

const needsOf = ({url}: Feed) => ({
  feed: {tradeFeed: url, tradeHistory: '', tradeProduct: 'BTC-USD'},
  paints: instantPaints,
  now: () => 0,
  onTrouble: () => undefined
});

describe('the market a page reads', () => {
  test('should ask for its feed once the page is taken over, and not before', async () => {
    const waiting = await standInFeed.listens();
    const open = await standInFeed.listens();
    render(<>
      <PrerenderedPage><Trading needs={needsOf(waiting)}/></PrerenderedPage>
      <Trading needs={needsOf(open)}/>
    </>);
    await standInFeed.waitsForSubscriber(open);
    expect(waiting.connections()).toBe(0);

    await pageTakeover.happens();

    await standInFeed.waitsForSubscriber(waiting);
  });
});
