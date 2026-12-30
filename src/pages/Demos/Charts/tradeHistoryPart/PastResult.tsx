import {FC} from 'react';
import {useControls} from '../../readerSettings/useControls';
import {ResultNote} from '../../Exhibit';
import {useFeed} from '../tradeSocketPart';
import {RequestWritten} from '../../readerSettings';
import {tradeHistory} from './tradeHistory';

const fetchedSays = (arrived: number, requestWritten: RequestWritten): string => {
  const {fetchedCount, liveCount, meetAt} = tradeHistory.joined('fetched', requestWritten, arrived);
  const fetchedCandles = fetchedCount === 1 ? '1 fetched candle' : `${fetchedCount} fetched candles`;
  return fetchedCount === 0
    ? `The fetched candles have all left the drawing. All ${tradeHistory.shown} candles are live.`
    : `${fetchedCandles}, then ${liveCount} live ones.${meetAt
      .map(openedAt => ` They meet at ${tradeHistory.clockTime(openedAt)}.`).orElse('')}`;
};

const notFetchedSays = (arrived: number, requestWritten: RequestWritten): string =>
  `${tradeHistory.joined('not-fetched', requestWritten, arrived).liveCount} live candles. Nothing before them has been `
  + 'fetched.';

const PastResultLine: FC = () => {
  const {past, requestWritten} = useControls();
  const [{arrived}] = useFeed();
  return <p className="paragraph bold">{past === 'fetched'
    ? fetchedSays(arrived, requestWritten)
    : notFetchedSays(arrived, requestWritten)}</p>;
};

export const PastResult: FC = () => {
  const pastFetched = useControls().past === 'fetched';
  return <>
    <PastResultLine/>
    <output aria-label="what the drawing shows" className="off-screen">{pastFetched
      ? 'The drawing joins the fetched candles to the live ones.'
      : 'The drawing holds only live candles.'}</output>
    {pastFetched
      ? <p className="paragraph">A fetched candle that opened at or after the first live one is dropped, so no minute
        is counted twice. The dashed boxes are those. The drawing then keeps the newest {tradeHistory.shown}, so the
        oldest candles leave from the left as new ones arrive.</p>
      : <p className="paragraph">Until the past is fetched, the drawing holds only live candles.</p>}
    <p className="paragraph">Both ways send the same request, make the same four checks and keep the same candles.</p>
    {pastFetched
      ? <ResultNote label="In this drawing:">the fetched candles and the live trades are made up. At first, two of the
        fetched candles cover minutes the live trades also cover, so the join has something to drop.</ResultNote>
      : <ResultNote label="In this drawing:">the live trades are made up.</ResultNote>}
  </>;
};
