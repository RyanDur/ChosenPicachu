import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useChallengeInbox} from '../useChallengeInbox';
import {WaitingChallenge, WaitingChallengeProvider} from './WaitingChallenge';
import {challengeInbox} from '../challengeInbox';
import {inboxWords} from '../inboxWords';
import '../../DashboardPart.css';
import '../../BoardCards.css';
import './WaitingChallengeList.css';

const elsewhere = 'Challenges arrive in the other tab where this site is open.';

const behind = 'Lichess did not answer, so challenges may be missing here. This page keeps asking.';

const headingId = 'chess-waiting';

export const WaitingChallengeList: FC = () => {
  const {held} = useChallengeInbox();
  const said = held.outcome.map(inboxWords.outcome).orElse('');
  return <>
    {held.isHeardInAnotherTab && <p className="paragraph muted-ink">{elsewhere}</p>}
    {has(held.challenges) && <section className="dashboard-part" aria-labelledby={headingId}>
      <h3 className="serif-heading" id={headingId}>Waiting for you</h3>
      <ul className="board-cards waiting-challenge-list">
        {held.challenges.map(({id}) => <WaitingChallengeProvider key={id} id={id}>
          <WaitingChallenge/>
        </WaitingChallengeProvider>)}
      </ul>
    </section>}
    <output className="waiting-said paragraph muted-ink">{said}</output>
    {challengeInbox.isBehind(held) && <p className="paragraph muted-ink">{behind}</p>}
  </>;
};
