import {FC, useId} from 'react';
import {classes} from '@components';
import {clockLimits, useClockChosen} from './clock';
import {clockFieldLook} from './clockFieldLook';

export const EachMoveClock: FC = () => {
  const {'games-days': daysChosen, chooses} = useClockChosen();
  const id = useId();
  return <>
    <section className="clock-rows paragraph">
      <label htmlFor={id}>Each move may take up to</label>
      <select id={id} className={classes.of('clock-days clock-field', clockFieldLook)}
        value={daysChosen} onChange={({currentTarget}) => chooses({'games-days': Number(currentTarget.value)})}>
        {clockLimits.days.map(days => <option key={days} value={days}>{days === 1 ? '1 day' : `${days} days`}</option>)}
      </select>
    </section>
    <p className="caption muted-ink">For a game played over days, a move at a time.</p>
  </>;
};
