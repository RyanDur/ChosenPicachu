import {ChangeEvent, FC, useId} from 'react';
import {maybe, Maybe, notEmpty} from '@ryandur/sand';
import * as schema from 'schemawax';
import {classes} from '@components';
import {AmountField} from './AmountField';
import {clockLimits, useClockChosen} from './clock';
import {clockFieldLook} from './clockFieldLook';
import {limitsMet, useLimitMet} from './limitMet';
import {useTooFastOnline} from './useTooFastOnline';

const amountsAtFirst = {seconds: 30, minutes: 15, hours: 1};

const unit = schema.literalUnion('seconds', 'minutes', 'hours');

const typedIn = ({value, valueAsNumber}: HTMLInputElement): Maybe<number> =>
  maybe(value, notEmpty).map(() => Math.floor(valueAsNumber));

export const WholeGameClock: FC = () => {
  const {
    'games-time': amount, 'games-unit': unitChosen, 'games-added': secondsAdded, chooses, types
  } = useClockChosen();
  const {enoughSaid} = useTooFastOnline();
  const {limitMet, dispatch} = useLimitMet();
  const unitId = useId();
  const secondsId = useId();
  const most = clockLimits.most[unitChosen];

  const startsWith = ({currentTarget}: ChangeEvent<HTMLInputElement>): void => {
    typedIn(currentTarget).map(typed => {
      dispatch(limitsMet.timeTyped(unitChosen, typed));
      types({'games-time': clockLimits.amountTaken(unitChosen, typed)});
    });
  };
  const adds = ({currentTarget}: ChangeEvent<HTMLInputElement>): void => {
    const typed = typedIn(currentTarget).orElse(0);
    dispatch(limitsMet.addedTyped(typed));
    types({'games-added': clockLimits.secondsAddedTaken(typed)});
  };
  const picksSeconds = ({currentTarget}: ChangeEvent<HTMLSelectElement>): void => {
    dispatch(limitsMet.cleared());
    chooses({'games-time': Number(currentTarget.value)});
  };
  const picksUnit = ({currentTarget}: ChangeEvent<HTMLSelectElement>): void => {
    dispatch(limitsMet.cleared());
    maybe(unit.decode(currentTarget.value))
      .map(picked => chooses({'games-unit': picked, 'games-time': amountsAtFirst[picked]}));
  };

  return <>
    <section className="clock-rows paragraph">
      {unitChosen === 'seconds'
        ? <>
          <label htmlFor={secondsId}>Each player starts with</label>
          <select id={secondsId} className={classes.of('clock-field', clockFieldLook)} value={amount}
            onChange={picksSeconds}>
            {clockLimits.seconds.map(offered => <option key={offered} value={offered}>{offered}</option>)}
          </select>
        </>
        : <AmountField label="Each player starts with" value={amount} min={1} max={most} onChange={startsWith}/>}
      <label className="off-screen" htmlFor={unitId}>Unit</label>
      <select id={unitId} className={classes.of('clock-field', clockFieldLook)} value={unitChosen}
        onChange={picksUnit}>
        {Object.keys(amountsAtFirst).map(offered => <option key={offered} value={offered}>{offered}</option>)}
      </select>
      <AmountField label="Added after each move" value={secondsAdded} min={0} max={clockLimits.mostSecondsAdded}
        onChange={adds}/>
      <span className="muted-ink">seconds</span>
    </section>
    <output className="caption refusal-ink">{maybe(limitsMet.said(limitMet), notEmpty).orElse(enoughSaid)}</output>
    <p className="caption muted-ink">Added seconds keep a long game from ending only because a clock ran out. Zero is
      fine.</p>
  </>;
};
