import {render} from '@testing-library/react';
import {EnvironmentProvider} from '@environment';
import {environment} from '@transport';
import {pageAheadOfTime} from '@__test_support/pageAheadOfTime';
import {PageBuiltAheadOfTime} from '@__test_support/PageBuiltAheadOfTime';
import {TestApp} from '@__test_support/TestApp';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';

describe('the market a page reads', () => {
  test('should ask for its feed once the page is taken over, and not before', async () => {
    const waiting = await listeningFeed();
    const open = await listeningFeed();
    render(<TestApp at="/" feed={waiting}>
      <PageBuiltAheadOfTime><Trading/></PageBuiltAheadOfTime>
      <EnvironmentProvider environment={{...environment, tradeFeed: open.url}}><Trading/></EnvironmentProvider>
    </TestApp>);
    await feedIsSubscribed(open);
    expect(waiting.connections()).toBe(0);

    await pageAheadOfTime.isTakenOver();

    await feedIsSubscribed(waiting);
  });
});
