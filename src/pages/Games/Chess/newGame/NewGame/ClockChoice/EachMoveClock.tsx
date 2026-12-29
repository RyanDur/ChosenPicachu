import {FC, useId} from 'react';
import {clockLimits} from '@components/lichess/clocks';
import {useNewGameClock} from '../../newGameClock';

export const EachMoveClock: FC = () => {
  const {'games-days': daysChosen, chooses} = useNewGameClock();
  const id = useId();
  return <>
    <section className="clock-rows paragraph">
      <label className="clock-label" htmlFor={id}>Each move may take up to</label>
      <select id={id} className="clock-days clock-field club-field"
        value={daysChosen} onChange={({currentTarget}) => chooses({'games-days': Number(currentTarget.value)})}>
        {clockLimits.days.map(days => <option key={days} value={days}>{days === 1 ? '1 day' : `${days} days`}</option>)}
      </select>
    </section>
    <p className="caption muted-ink">For a game played over days, a move at a time.</p>
  </>;
};
