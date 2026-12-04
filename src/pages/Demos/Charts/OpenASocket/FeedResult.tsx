import {FC} from 'react';
import {maybe} from '@ryandur/sand';
import {liveTrades} from '@pages/Demos/Market';
import {useControls} from '../../Controls';
import {ResultLine} from '../../Exhibit';
import {feed} from './feed';
import {useFeed} from './useFeed';

export const FeedResult: FC = () => {
  const {connection} = useControls();
  const [{arrived, kept, told}] = useFeed();
  return <>
    <p className="paragraph bold">{feed.said({arrived, kept}, connection)}</p>
    <output className="off-screen" aria-label="what the feed kept">{told.mBind(snapshot => maybe(snapshot.counts).map(counts => feed.said(counts, snapshot.connection))).orElse('')}</output>
    <p className="paragraph">A message counts only if it passes all three checks. What fails never reaches the data the
      page draws from.</p>
    <ResultLine label="How many we keep:">the newest {liveTrades.cap.toLocaleString('en-US')} trades. The feed never
      ends, and the page must not grow with it.</ResultLine>
    <ResultLine label="In this drawing:">the messages are made up, and some are wrong on purpose, so the checks have
      something to drop. The built page connects to Coinbase.</ResultLine>
  </>;
};
