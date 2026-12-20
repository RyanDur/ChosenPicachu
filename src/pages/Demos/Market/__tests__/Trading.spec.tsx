import {render} from '@testing-library/react';
import {hydration} from '@components';
import {EnvironmentProvider} from '@environment';
import {environment} from '@transport';
import {TestApp} from '@__test_support/TestApp';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';

describe('the market a page reads', () => {
  test('should ask for no feed until the page is taken over', async () => {
    const beforeTheTakeover = await listeningFeed();
    const afterTheTakeover = await listeningFeed();

    render(<TestApp at="/" feed={beforeTheTakeover}>
      <hydration.Taken.Provider value={false}><Trading/></hydration.Taken.Provider>
      <EnvironmentProvider environment={{...environment, tradeFeed: afterTheTakeover.url}}>
        <Trading/>
      </EnvironmentProvider>
    </TestApp>);

    await feedIsSubscribed(afterTheTakeover);
    expect(beforeTheTakeover.connections()).toBe(0);
  });
});
