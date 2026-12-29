import {screen, waitFor} from '@testing-library/react';
import {Feed, feedIsSubscribed} from '@components/market/__test_support';

const status = (): HTMLElement => screen.getByRole('status', {name: 'feed'});

export const deskFeed = {
  status,
  isLive: async (feed: Feed): Promise<void> => {
    await waitFor(() => expect(status()).toHaveTextContent(/^live$/));
    await feedIsSubscribed(feed);
  }
};
