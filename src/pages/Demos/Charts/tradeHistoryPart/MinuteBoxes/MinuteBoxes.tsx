import {FC, useId} from 'react';
import {classes} from '@components';
import {useControls} from '../../../readerSettings/useControls';
import {useFeed} from '../../tradeSocketPart';
import {tradeHistory} from '../tradeHistory';
import {minuteLook} from './minuteLook';
import {minuteWords} from './minuteWords';
import '../../../LittleWindow.css';
import './MinuteBoxes.css';

export const MinuteBoxes: FC = () => {
  const [{arrived}] = useFeed();
  const {past, requestWritten} = useControls();
  const {minutes} = tradeHistory.joined(past, requestWritten, arrived);
  const barId = useId();
  return <figure className="little-window outlined-card">
    <figcaption id={barId} className="little-bar captioned-bar">One box for each minute ·
      light is fetched, dark is live, dashed is fetched and dropped by the join</figcaption>
    <ol className="past-minutes little-view" aria-labelledby={barId}>
      {minutes.map(({candle, kind}) => {
        const words = <>
          <time
            dateTime={new Date(candle.openedAt).toISOString()}>{tradeHistory.clockTime(candle.openedAt)}</time> <data
            className="large-body bold" value={candle.close}>{candle.close}</data> {minuteWords[kind]}
        </>;
        return <li key={`${kind} ${candle.openedAt}`}
          className={classes.of('past-minute caption rounded-corners', minuteLook[kind])}>
          {kind === 'dropped' ? <s className="past-minute-words">{words}</s> : words}
        </li>;
      })}
    </ol>
  </figure>;
};
