import {FC, useId} from 'react';
import {Menu} from '@components/Menu';
import type {DeclineReason} from '../lichess';
import {declineLook} from './declineLook';
import {useChallengeWaiting} from './useChallengeWaiting';

const reasons: readonly {readonly reason: DeclineReason; readonly said: string}[] = [
  {reason: 'later', said: 'Not now, maybe later'},
  {reason: 'tooFast', said: 'That clock is too fast for me'},
  {reason: 'tooSlow', said: 'That clock is too slow for me'}
];

type DeclineReasonsProps = {readonly describedBy: string};

export const DeclineReasons: FC<DeclineReasonsProps> = ({describedBy}) => {
  const {isAsking, declines} = useChallengeWaiting();
  const menuId = useId();
  return <>
    <button type="button" popoverTarget={isAsking ? undefined : menuId} aria-label="Decline with a reason"
      aria-describedby={describedBy} aria-disabled={isAsking}
      className={declineLook}>
      with a reason<span className="waiting-arrow" aria-hidden="true">▾</span></button>
    <Menu id={menuId} popover="auto" aria-label="Decline with a reason"
      className="decline-reasons card rounded-corners lifted paragraph">
      <li className="waiting-terms caption muted-ink">Lichess passes the reason on, in their language.</li>
      {reasons.map(({reason, said}) => <li key={reason}>
        <button type="button" className="choosable"
          popoverTarget={menuId} popoverTargetAction="hide"
          onClick={() => declines(reason)}>{said}</button>
      </li>)}
    </Menu>
  </>;
};
