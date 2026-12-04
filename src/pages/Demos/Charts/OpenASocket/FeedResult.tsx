import {FC} from 'react';
import {liveTrades} from '@pages/Demos/Market';
import {useControls} from '../../Controls';
import {ResultLine, Verdict} from '../../Exhibit';
import {useFeed} from './useFeed';

export const FeedResult: FC = () => {
  const {connection} = useControls();
  const [{arrived, kept}] = useFeed();
  return <>
    <Verdict aria-label="what the feed kept">{`${arrived} messages so far: ${kept} kept as trades, ${arrived - kept} dropped.`}
      {connection === 'closed' && ' The connection is closed, so nothing more arrives by itself.'}</Verdict>
    <p className="paragraph">A message counts only if it passes all three checks. What fails never reaches the data the
      page draws from.</p>
    <ResultLine label="How many we keep:">the newest {liveTrades.cap.toLocaleString('en-US')} trades. The feed never
      ends, and the page must not grow with it.</ResultLine>
    <ResultLine label="In this drawing:">the messages are made up, and some are wrong on purpose, so the checks have
      something to drop. The built page connects to Coinbase.</ResultLine>
  </>;
};
