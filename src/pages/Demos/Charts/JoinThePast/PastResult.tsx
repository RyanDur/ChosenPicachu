import {FC} from 'react';
import {useControls} from '../../Controls';
import {ResultLine} from '../../Exhibit';
import {thePast} from './the-past';

const FetchedResult: FC = () => {
  const {fetched, live, meetAt} = thePast.joined('fetched');
  return <>
    <p className="paragraph bold">{`${fetched} fetched candles, then ${live} live ones.`}{meetAt
      .map(openedAt => ` They meet at ${thePast.minuteOfDay(openedAt)}.`).orElse('')}</p>
    <p className="paragraph">A fetched candle that opened at or after the first live one is dropped, so no minute is
      counted twice. The crossed-out boxes are those. The drawing then keeps the newest 7, so the oldest candles leave
      from the left as new ones arrive.</p>
  </>;
};

const NotFetchedResult: FC = () => <>
  <p className="paragraph bold">{`Only the live candles so far: ${thePast.joined('not-fetched').live}. The chart starts at the minute the reader arrived.`}</p>
  <p className="paragraph">Until the past arrives, the left of the chart is empty.</p>
</>;

export const PastResult: FC = () => <>
  {useControls().past === 'fetched' ? <FetchedResult/> : <NotFetchedResult/>}
  <ResultLine label="In this drawing:">the fetched candles and the live trades are made up. Two of the fetched candles
    cover minutes the live trades also cover, so the join has something to drop.</ResultLine>
</>;
