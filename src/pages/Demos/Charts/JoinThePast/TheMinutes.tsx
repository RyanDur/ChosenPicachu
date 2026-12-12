import {FC, useId} from 'react';
import {classes} from '@components';
import {useControls} from '../../Controls';
import {useFeed} from '../OpenASocket';
import {thePast} from './the-past';
import {minuteLook} from './minuteLook';
import {minuteWords} from './minuteWords';

export const TheMinutes: FC = () => {
  const [{arrived}] = useFeed();
  const {past, requestWritten} = useControls();
  const {minutes} = thePast.joined(thePast.seeds[requestWritten][past], arrived, requestWritten);
  const barId = useId();
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption id={barId} className="little-bar caption uppercase field hairline-rule-below">One box for each minute ·
      light is fetched, dark is live, dashed is fetched and dropped by the join</figcaption>
    <ol className="past-minutes little-view" aria-labelledby={barId}>
      {minutes.map(({candle, kind}) => {
        const words = <>
          <time dateTime={new Date(candle.openedAt).toISOString()}>{thePast.clockTime(candle.openedAt)}</time>
          {' '}<data className="large-body bold" value={candle.close}>{candle.close}</data>
          {' '}{minuteWords[kind]}
        </>;
        return <li key={`${kind} ${candle.openedAt}`}
          className={classes.of('past-minute caption rounded-corners', minuteLook[kind])}>
          {kind === 'dropped' ? <s className="past-minute-words">{words}</s> : words}
        </li>;
      })}
    </ol>
  </figure>;
};
