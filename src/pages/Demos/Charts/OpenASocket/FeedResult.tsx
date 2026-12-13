import {FC} from 'react';
import {useControls} from '../../Controls';
import {ResultLine, ResultNote} from '../../Exhibit';
import {feed} from './feed';
import {useFeed} from './useFeed';
import {capWritten} from '@pages/Demos/Market';

export const FeedResult: FC = () => {
  const {connection} = useControls();
  const [{arrived, kept}] = useFeed();
  return <>
    <p className="paragraph bold">{feed.said({arrived, kept}, connection)}</p>
    <p className="paragraph">Both ways keep and drop the same messages.</p>
    <p className="paragraph">A message counts only if it passes all three checks. What fails never reaches the data the
      page draws from.</p>
    <ResultLine label="How many we keep:">the newest {capWritten} trades. The feed never
      ends, and the page must not grow with it.</ResultLine>
    <ResultNote label="In this drawing:">the messages are made up, and some are wrong on purpose, so the checks have
      something to drop. The built page connects to Coinbase.</ResultNote>
  </>;
};
