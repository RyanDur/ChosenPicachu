import {FC} from 'react';
import {useControls} from '../../Controls';
import {ResultLine} from '../../Exhibit';
import {useFeed} from '../OpenASocket';
import {thePast} from './the-past';

const FetchedCount: FC = () => {
  const [{arrived}] = useFeed();
  const {fetchedCount, liveCount, meetAt} = thePast.joined(thePast.seeds.fetched, arrived);
  const fetchedCandles = fetchedCount === 1 ? '1 fetched candle' : `${fetchedCount} fetched candles`;
  return fetchedCount === 0
    ? `The fetched candles have all left the drawing. All ${thePast.shown} candles are live.`
    : `${fetchedCandles}, then ${liveCount} live ones.${meetAt
      .map(openedAt => ` They meet at ${thePast.clockTime(openedAt)}.`).orElse('')}`;
};

const NotFetchedCount: FC = () => {
  const [{arrived}] = useFeed();
  return `Only the live candles so far: ${thePast.joined(thePast.seeds['not-fetched'], arrived).liveCount}. The `
    + 'chart starts at the minute the reader arrived.';
};

export const PastResult: FC = () => {
  const pastFetched = useControls().past === 'fetched';
  return <>
    <output aria-label="what the drawing shows" className="paragraph bold">
      {pastFetched ? <FetchedCount/> : <NotFetchedCount/>}
    </output>
    {pastFetched
      ? <p className="paragraph">A fetched candle that opened at or after the first live one is dropped, so no minute
        is counted twice. The dashed boxes are those. The drawing then keeps the newest {thePast.shown}, so the oldest
        candles leave from the left as new ones arrive.</p>
      : <p className="paragraph">Until the past arrives, the left of the chart is empty.</p>}
    {pastFetched
      ? <ResultLine label="In this drawing:">the fetched candles and the live trades are made up. Two of the fetched
        candles cover minutes the live trades also cover, so the join has something to drop.</ResultLine>
      : <ResultLine label="In this drawing:">the live trades are made up.</ResultLine>}
  </>;
};
