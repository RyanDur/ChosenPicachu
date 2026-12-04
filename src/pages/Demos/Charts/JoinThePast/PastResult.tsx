import {FC} from 'react';
import {useControls} from '../../Controls';
import {ResultLine} from '../../Exhibit';
import {thePast} from './the-past';

const FetchedCount: FC = () => {
  const {fetched, live, meetAt} = thePast.joined(thePast.seeds.fetched);
  return `${fetched} fetched candles, then ${live} live ones.${meetAt
    .map(openedAt => ` They meet at ${thePast.minuteOfDay(openedAt)}.`).orElse('')}`;
};

const NotFetchedCount: FC = () =>
  `Only the live candles so far: ${thePast.joined(thePast.seeds['not-fetched']).live}. The chart starts at the minute the reader arrived.`;

const FetchedHow: FC = () =>
  <p className="paragraph">A fetched candle that opened at or after the first live one is dropped, so no minute is
    counted twice. The crossed-out boxes are those. The drawing then keeps the newest 7, so the oldest candles leave
    from the left as new ones arrive.</p>;

const NotFetchedHow: FC = () => <p className="paragraph">Until the past arrives, the left of the chart is empty.</p>;

export const PastResult: FC = () => {
  const fetched = useControls().past === 'fetched';
  return <>
    <output aria-label="what the join kept" className="paragraph bold">
      {fetched ? <FetchedCount/> : <NotFetchedCount/>}
    </output>
    {fetched ? <FetchedHow/> : <NotFetchedHow/>}
    <ResultLine label="In this drawing:">the fetched candles and the live trades are made up. Two of the fetched
      candles cover minutes the live trades also cover, so the join has something to drop.</ResultLine>
  </>;
};
