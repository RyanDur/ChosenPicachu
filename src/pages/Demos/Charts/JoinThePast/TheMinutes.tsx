import {FC, useId} from 'react';
import {classNames} from '@components';
import {useControls} from '../../Controls';
import {Minute, thePast} from './the-past';
import {minuteLook} from './minuteLook';
import {minuteWords} from './minuteWords';

const MinuteWritten: FC<{minute: Minute}> = ({minute: {candle, kind}}) => <>
  <time dateTime={new Date(candle.openedAt).toISOString()}>{thePast.clockTime(candle.openedAt)}</time>
  {' '}<strong className="large-body bold">{candle.close}</strong>
  {' '}<span>{minuteWords[kind]}</span>
</>;

export const TheMinutes: FC = () => {
  const {minutes} = thePast.joined(thePast.seeds[useControls().past]);
  const barId = useId();
  return <figure className="little-window card hairline-outline rounded-corners">
    <figcaption id={barId} className="little-bar caption uppercase field hairline-rule-below">One box for each minute ·
      light is fetched, dark is live, dashed is fetched and dropped by the join</figcaption>
    <ol className="past-minutes little-view" aria-labelledby={barId}>
      {minutes.map(minute => <li key={`${minute.kind} ${minute.candle.openedAt}`}
        className={classNames('past-minute caption rounded-corners', minuteLook[minute.kind])}>
        {minute.kind === 'dropped'
          ? <s className="past-minute-words"><MinuteWritten minute={minute}/></s>
          : <MinuteWritten minute={minute}/>}
      </li>)}
    </ol>
  </figure>;
};
