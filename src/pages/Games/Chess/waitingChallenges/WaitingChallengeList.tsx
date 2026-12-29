import {FC} from 'react';
import {empty, not} from '@ryandur/sand';
import {WaitingChallengeContext} from './WaitingChallengeContext';
import {useWaiting} from './useWaiting';
import {WaitingChallenge} from './WaitingChallenge';
import {waiting} from './waiting';
import './WaitingChallengeList.css';

const elsewhere = 'Challenges arrive in the other tab where this site is open.';

const behind = 'Lichess did not answer, so challenges may be missing here. This page keeps asking.';

const headingId = 'chess-waiting';

export const WaitingChallengeList: FC = () => {
  const {held} = useWaiting();
  return <>
    {held.isHeardInAnotherTab && <p className="paragraph muted-ink">{elsewhere}</p>}
    {not(empty(held.challenges)) && <section className="dashboard-part" aria-labelledby={headingId}>
      <h3 className="serif-heading" id={headingId}>Waiting for you</h3>
      <ul className="board-cards waiting-challenge-list">
        {held.challenges.map(({id}) => <WaitingChallengeContext key={id} id={id}>
          <WaitingChallenge/>
        </WaitingChallengeContext>)}
      </ul>
    </section>}
    <output className="waiting-said paragraph muted-ink">{held.said}</output>
    {waiting.isBehind(held) && <p className="paragraph muted-ink">{behind}</p>}
  </>;
};
