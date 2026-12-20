import {FC, useState} from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {hydration} from '@components';
import {EnvironmentProvider} from '@environment';
import {environment} from '@transport';
import {TestApp} from '@__test_support/TestApp';
import {feedIsSubscribed} from '@pages/Demos/__test_support';
import {listeningFeed} from '@pages/Demos/__test_support/feed';
import {Trading} from '@pages/Demos/Market/Trading';

const PageBuiltAheadOfTime: FC = () => {
  const [isTakenOver, setTakenOver] = useState(false);
  return <hydration.Taken.Provider value={isTakenOver}>
    <Trading/>
    <button type="button" onClick={() => setTakenOver(true)}>take over the page</button>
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

    await userEvent.click(screen.getByRole('button', {name: 'take over the page'}));

    await feedIsSubscribed(waiting);
  });
});
