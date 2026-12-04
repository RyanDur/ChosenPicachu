import {FC, useState} from 'react';
import {useControls} from '../../Controls';
import {ResultLine} from '../../Exhibit';
import {useFeed} from '../OpenASocket';
import {thePast} from './the-past';

const fetchedSays = (arrived: number): string => {
  const {fetchedCount, liveCount, meetAt} = thePast.joined(thePast.seeds.fetched, arrived);
  const fetchedCandles = fetchedCount === 1 ? '1 fetched candle' : `${fetchedCount} fetched candles`;
  return fetchedCount === 0
    ? `The fetched candles have all left the drawing. All ${thePast.shown} candles are live.`
    : `${fetchedCandles}, then ${liveCount} live ones.${meetAt
      .map(openedAt => ` They meet at ${thePast.clockTime(openedAt)}.`).orElse('')}`;
};

const notFetchedSays = (arrived: number): string =>
  `${thePast.joined(thePast.seeds['not-fetched'], arrived).liveCount} live candles. Nothing before them has been `
  + 'fetched.';

const useDrawingSays = (): string => {
  const pastFetched = useControls().past === 'fetched';
  const [{arrived}] = useFeed();
  return pastFetched ? fetchedSays(arrived) : notFetchedSays(arrived);
};

const WhatTheDrawingShows: FC = () => <p className="paragraph bold">{useDrawingSays()}</p>;

const WhatThePastChoiceShowed: FC = () => {
  const [said] = useState(useDrawingSays());
  return <output aria-label="what the drawing shows" className="off-screen">{said}</output>;
};

export const PastResult: FC = () => {
  const {past} = useControls();
  const pastFetched = past === 'fetched';
  return <>
    <WhatTheDrawingShows/>
    <WhatThePastChoiceShowed key={past}/>
    {pastFetched
      ? <p className="paragraph">A fetched candle that opened at or after the first live one is dropped, so no minute
        is counted twice. The dashed boxes are those. The drawing then keeps the newest {thePast.shown}, so the oldest
        candles leave from the left as new ones arrive.</p>
      : <p className="paragraph">Until the past is fetched, the drawing holds only live candles.</p>}
    {pastFetched
      ? <ResultLine label="In this drawing:">the fetched candles and the live trades are made up. At first, two of the
        fetched candles cover minutes the live trades also cover, so the join has something to drop.</ResultLine>
      : <ResultLine label="In this drawing:">the live trades are made up.</ResultLine>}
  </>;
};
