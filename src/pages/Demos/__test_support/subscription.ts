import {screen, waitFor} from '@testing-library/react';
import {Feed, feedIsSubscribed} from '@components/market/__test_support';

export const feedStatus = (): HTMLElement => screen.getByRole('status', {name: 'feed'});

export const feedIsLive = async (feed: Feed): Promise<void> => {
  await waitFor(() => expect(feedStatus()).toHaveTextContent(/^live$/));
  await feedIsSubscribed(feed);
};
