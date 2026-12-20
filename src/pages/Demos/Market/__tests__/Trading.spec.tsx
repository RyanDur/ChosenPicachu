import {FC, useState} from 'react';
import {render} from '@testing-library/react';
import {hydration} from '@components';
import {EnvironmentProvider} from '@environment';
import {environment} from '@transport';
import {TestApp} from '@__test_support/TestApp';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {pageAheadOfTime} from '@pages/Demos/Market/__test_support/pageAheadOfTime';
import {Trading} from '@pages/Demos/Market/Trading';

const PageBuiltAheadOfTime: FC = () => {
  const [isTakenOver, setTakenOver] = useState(false);
  return <hydration.Taken.Provider value={isTakenOver}>
    <Trading/>
    <button type="button" onClick={() => setTakenOver(true)}>{pageAheadOfTime.asked}</button>
  </hydration.Taken.Provider>;
};

describe('the market a page reads', () => {
  test('should ask for its feed once the page is taken over, and not before', async () => {
    const waiting = await listeningFeed();
    const open = await listeningFeed();
    render(<TestApp at="/" feed={waiting}>
      <PageBuiltAheadOfTime/>
      <EnvironmentProvider environment={{...environment, tradeFeed: open.url}}><Trading/></EnvironmentProvider>
    </TestApp>);
    await feedIsSubscribed(open);
    expect(waiting.connections()).toBe(0);

    await pageAheadOfTime.isTakenOver();

    await feedIsSubscribed(waiting);
  });
});
