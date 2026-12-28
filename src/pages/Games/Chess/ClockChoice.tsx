import {FC, useId} from 'react';
import {not} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {usePopoverClosing} from '@page/popoverClosing';
import {Choice, PillGlider} from '@components/PillGlider';
import {ClockKind, clocks} from './clock';
import {EachMoveClock} from './EachMoveClock';
import {useNewGameClock} from './newGameClock';
import {useTooFastOnline} from './useTooFastOnline';
import {WholeGameClock} from './WholeGameClock';
import './ClockChoice.css';

const kinds: readonly Choice<ClockKind>[] = [
  {words: 'no clock', value: 'none'}, {words: 'whole game', value: 'whole'}, {words: 'each move', value: 'move'}
];

export const ClockChoice: FC = () => {
  const {'games-clock': kind, clock, chooses} = useNewGameClock();
  const {isTooFast, tooFastSaid} = useTooFastOnline();
  const menuId = useId();
  const titleId = useId();
  const inWords = clocks.said(clock);
  const closing = usePopoverClosing();
  return <fieldset className="clock-choice">
    <legend className="clock-caption caption">Clock</legend>
    <button type="button" popoverTarget={menuId} disabled={not(useHydrated())}
      aria-label={`The clock: ${inWords}. ${isTooFast ? `${tooFastSaid} ` : ''}Change it.`}
      className={classes.of('clock-opener card rounded-corners paragraph attentive reachable',
        isTooFast ? 'refusal-outlined refusal-ink' : 'club-outlined ringed-when-open')}>
      <span className="capitalized">{inWords}</span>
      <span className="clock-arrow" aria-hidden="true">▾</span>
    </button>
    <section id={menuId} ref={closing.ref} popover="auto" className="clock-menu card club-outlined rounded-corners lifted"
      aria-labelledby={titleId} onBeforeToggle={closing.onBeforeToggle}>
      <h4 className="clock-title serif sub-title bold" id={titleId}>Clock</h4>
      <fieldset className="clock-kinds">
        <legend className="off-screen">The kind of clock</legend>
        <PillGlider name="clock"
          choices={kinds} chosen={kind} onChosen={chosen => chooses({'games-clock': chosen})}/>
      </fieldset>
      <section className="clock-body">
        {kind === 'none' && <p className="clock-lone paragraph muted-ink">Nobody runs out of time.</p>}
        {kind === 'whole' && <WholeGameClock/>}
        {kind === 'move' && <EachMoveClock/>}
      </section>
      <section className="clock-foot club-grounded club-ruled-above">
        <button type="button" popoverTarget={menuId} popoverTargetAction="hide"
          className="clock-done club-pressable borderless rounded-corners paragraph bold reachable">Done</button>
      </section>
    </section>
  </fieldset>;
};
