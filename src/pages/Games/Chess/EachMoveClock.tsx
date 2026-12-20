import {FC, useId} from 'react';
import {clockLimits, useClockChosen} from './clock';

export const EachMoveClock: FC = () => {
  const {'games-days': daysChosen, chooses} = useClockChosen();
  const id = useId();
  return <>
    <p className="clock-rows paragraph">
      <label htmlFor={id}>Each move may take up to</label>
      <select id={id} className="clock-days clock-field card club-outlined rounded-corners paragraph reachable"
        value={daysChosen} onChange={({currentTarget}) => chooses({'games-days': Number(currentTarget.value)})}>
        {clockLimits.days.map(days => <option key={days} value={days}>{days === 1 ? '1 day' : `${days} days`}</option>)}
      </select>
    </p>
    <p className="caption muted-ink">For a game played over days, a move at a time.</p>
  </>;
};
