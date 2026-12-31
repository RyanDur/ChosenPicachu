import {FC} from 'react';
import {feed} from './feed';
import {useFeed} from './useFeed';

export const FeedAnnouncement: FC = () => {
  const [heard] = useFeed();
  return <output className="off-screen" aria-label="what the feed kept">
    {feed.announced(heard)}
  </output>;
};
