import {FC, useId} from 'react';
import {has} from '@ryandur/sand';
import {classes} from '@components';
import {Choice, LegendLook, PillGlider} from '@components/PillGlider';
import {clocks, useClockChosen} from './clock';
import {EachMoveClock} from './EachMoveClock';
import {limitsMet, useLimitMet} from './limitMet';
import {WholeGameClock} from './WholeGameClock';
import './ClockChoice.css';

const kinds: readonly Choice<'none' | 'whole' | 'move'>[] = [
  {words: 'no clock', value: 'none'}, {words: 'whole game', value: 'whole'}, {words: 'each move', value: 'move'}
];

type ClockChoiceProps = {readonly isOnline: boolean};

export const ClockChoice: FC<ClockChoiceProps> = ({isOnline}) => {
  const {'games-clock': kind, clock, chooses} = useClockChosen();
  const {dispatch} = useLimitMet();
  const menuId = useId();
  const titleId = useId();
  const inWords = clocks.said(clock);
  const enoughSaid = isOnline
    ? clocks.enoughOnline(clock).map(enough =>
      `Too fast for an online game. Lichess takes 3 minutes each or more here, or ${enough}.`).orElse('')
    : '';
  const isTooFast = has(enoughSaid);
  const picksAKind = (chosen: 'none' | 'whole' | 'move'): void => {
    dispatch(limitsMet.cleared());
    chooses({'games-clock': chosen});
  };
  return <fieldset className="clock-choice">
    <legend className="clock-caption caption">Clock</legend>
    <button type="button" popoverTarget={menuId}
      aria-label={`The clock: ${inWords}. ${isTooFast ? 'Too fast for an online game. ' : ''}Change it.`}
      className={classes.of('clock-opener card rounded-corners paragraph attentive reachable',
        isTooFast ? 'refusal-outlined refusal-ink' : 'club-outlined ringed-when-open')}>
      <span className="capitalized ellipsis">{inWords}</span>
      <span className="clock-arrow" aria-hidden="true">▾</span>
    </button>
    <section id={menuId} popover="auto" className="clock-menu card club-outlined rounded-corners lifted"
      aria-labelledby={titleId}>
      <h4 className="clock-title serif sub-title bold" id={titleId}>Clock</h4>
      <LegendLook.Provider value="off-screen">
        <PillGlider className="clock-kinds" label="The kind of clock" name="clock" choices={kinds} chosen={kind}
          onChosen={picksAKind}/>
      </LegendLook.Provider>
      <section className="clock-body">
        {kind === 'none' && <p className="clock-lone paragraph muted-ink">Nobody runs out of time.</p>}
        {kind === 'whole' && <WholeGameClock enoughSaid={enoughSaid}/>}
        {kind === 'move' && <EachMoveClock/>}
      </section>
      <section className="clock-foot club-grounded club-ruled-above">
        <button type="button" popoverTarget={menuId} popoverTargetAction="hide"
          className="clock-done club-pressable borderless rounded-corners paragraph bold reachable">Done</button>
      </section>
    </section>
  </fieldset>;
};
