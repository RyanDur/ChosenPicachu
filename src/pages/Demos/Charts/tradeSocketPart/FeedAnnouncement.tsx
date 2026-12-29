import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {feed} from './feed';
import {useFeed} from './useFeed';

export const FeedAnnouncement: FC = () => {
  const [{announced}] = useFeed();
  return <output className="off-screen" aria-label="what the feed kept">
    {announced.mBind(snapshot => maybe(snapshot.counts).map(counts => feed.said(counts, snapshot.connection))).orElse('')}
  </output>;
};
