import {ChangeEvent, FC, useId, useState} from 'react';
import {maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {AmountField} from './AmountField';
import {clockLimits, useClockChosen} from './clock';

const amountsAtFirst = {seconds: 30, minutes: 15, hours: 1};

const unit = schema.literalUnion('seconds', 'minutes', 'hours');

const fieldLook = 'clock-field card club-outlined rounded-corners paragraph reachable';

type WholeGameClockProps = {readonly enoughSaid: string};

export const WholeGameClock: FC<WholeGameClockProps> = ({enoughSaid}) => {
  const {
    'games-time': amount, 'games-unit': unitChosen, 'games-added': secondsAdded, chooses, types
  } = useClockChosen();
  const [limitSaid, setLimitSaid] = useState('');
  const unitId = useId();
  const secondsId = useId();
  const most = clockLimits.most[unitChosen];

  const startsWith = (typed: number): void => {
    const tooShort = typed < 1 ? 'The shortest is 1.' : '';
    setLimitSaid(typed > most ? `Lichess takes up to ${most} ${unitChosen}, so this is set to ${most}.` : tooShort);
    types({'games-time': clockLimits.amountTaken(unitChosen, typed)});
  };
  const adds = (typed: number): void => {
    const longest = clockLimits.mostSecondsAdded;
    setLimitSaid(typed > longest
      ? `Lichess adds up to ${longest} seconds a move, so this is set to ${longest}.`
      : '');
    types({'games-added': clockLimits.secondsAddedTaken(typed)});
  };
  const picksSeconds = ({currentTarget}: ChangeEvent<HTMLSelectElement>): void => {
    setLimitSaid('');
    chooses({'games-time': Number(currentTarget.value)});
  };
  const picksUnit = ({currentTarget}: ChangeEvent<HTMLSelectElement>): void => {
    setLimitSaid('');
    maybe(unit.decode(currentTarget.value))
      .map(picked => chooses({'games-unit': picked, 'games-time': amountsAtFirst[picked]}));
  };

  return <>
    <p className="clock-rows paragraph">
      {unitChosen === 'seconds'
        ? <>
          <label htmlFor={secondsId}>Each player starts with</label>
          <select id={secondsId} className={fieldLook} value={amount} onChange={picksSeconds}>
            {clockLimits.seconds.map(offered => <option key={offered} value={offered}>{offered}</option>)}
          </select>
        </>
        : <AmountField label="Each player starts with" value={amount} min={1} max={most} onTyped={startsWith}/>}
      <label className="off-screen" htmlFor={unitId}>Unit</label>
      <select id={unitId} className={fieldLook} value={unitChosen} onChange={picksUnit}>
        {Object.keys(amountsAtFirst).map(offered => <option key={offered} value={offered}>{offered}</option>)}
      </select>
      <AmountField label="Added after each move" value={secondsAdded} min={0} max={clockLimits.mostSecondsAdded}
        whenEmptied={0} onTyped={adds}/>
      <span className="muted-ink">seconds</span>
    </p>
    <output className="caption refusal-ink">{limitSaid === '' ? enoughSaid : limitSaid}</output>
    <p className="caption muted-ink">Added seconds keep a long game from ending only because a clock ran out. Zero is
      fine.</p>
  </>;
};
