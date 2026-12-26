import {ChangeEvent, FC, useId} from 'react';
import {maybe, Maybe, notEmpty} from '@ryandur/sand';
import * as schema from 'schemawax';
import {classes} from '@components';
import {clockLimits} from './clock';
import {clockFieldLook} from './clockFieldLook';
import {TypedAmount, useNewGameClock} from './newGameClock';
import {useTooFastOnline} from './useTooFastOnline';

const amountsAtFirst = {seconds: 30, minutes: 15, hours: 1};

const unit = schema.literalUnion('seconds', 'minutes', 'hours');

const typedIn = ({value, valueAsNumber}: HTMLInputElement): Maybe<number> =>
  maybe(value, notEmpty).map(() => Math.floor(valueAsNumber));

export const WholeGameClock: FC = () => {
  const {
    'games-time': amount, 'games-unit': unitChosen, 'games-added': secondsAdded,
    limitsSaid, emptied, chooses, typesTheTime, typesWhatIsAdded, empties, leavesTheField
  } = useNewGameClock();
  const {enoughSaid} = useTooFastOnline();
  const unitId = useId();
  const secondsId = useId();
  const timeId = useId();
  const addedId = useId();
  const most = clockLimits.most[unitChosen];

  const startsWith = ({currentTarget}: ChangeEvent<HTMLInputElement>): void => {
    typedIn(currentTarget).either(typesTheTime, () => empties('games-time'));
  };
  const adds = ({currentTarget}: ChangeEvent<HTMLInputElement>): void =>
    typedIn(currentTarget).either(typesWhatIsAdded, () => empties('games-added'));
  const shown = (amount: TypedAmount, written: number): number | '' => emptied.includes(amount) ? '' : written;
  const picksSeconds = ({currentTarget}: ChangeEvent<HTMLSelectElement>): void =>
    chooses({'games-time': Number(currentTarget.value)});
  const picksUnit = ({currentTarget}: ChangeEvent<HTMLSelectElement>): void => {
    maybe(unit.decode(currentTarget.value))
      .map(picked => chooses({'games-unit': picked, 'games-time': amountsAtFirst[picked]}));
  };

  return <>
    <section className="clock-rows paragraph">
      {unitChosen === 'seconds'
        ? <>
          <label className="clock-label" htmlFor={secondsId}>Each player starts with</label>
          <select id={secondsId} className={classes.of('clock-seconds clock-field', clockFieldLook)} value={amount}
            onChange={picksSeconds}>
            {clockLimits.seconds.map(offered => <option key={offered} value={offered}>{offered}</option>)}
          </select>
        </>
        : <>
          <label className="clock-label" htmlFor={timeId}>Each player starts with</label>
          <input type="number" id={timeId} step={1} inputMode="numeric" min={1} max={most}
            className={classes.of('clock-amount', clockFieldLook)}
            value={shown('games-time', amount)} onChange={startsWith} onBlur={leavesTheField}/>
        </>}
      <label className="off-screen" htmlFor={unitId}>Unit</label>
      <select id={unitId} className={classes.of('clock-unit clock-field', clockFieldLook)} value={unitChosen}
        onChange={picksUnit}>
        {Object.keys(amountsAtFirst).map(offered => <option key={offered} value={offered}>{offered}</option>)}
      </select>
      <label className="clock-label" htmlFor={addedId}>Added after each move</label>
      <input type="number" id={addedId} step={1} inputMode="numeric" min={0} max={clockLimits.mostSecondsAdded}
        className={classes.of('clock-amount', clockFieldLook)}
        value={shown('games-added', secondsAdded)} onChange={adds} onBlur={leavesTheField}/>
      <span className="clock-unit muted-ink">seconds</span>
    </section>
    <output className="caption refusal-ink">{maybe(limitsSaid, notEmpty).orElse(enoughSaid)}</output>
    <p className="caption muted-ink">Added seconds keep a long game from ending only because a clock ran out. Zero is
      fine.</p>
  </>;
};
