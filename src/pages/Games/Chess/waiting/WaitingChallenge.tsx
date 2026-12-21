import {FC, useId} from 'react';
import {has, not} from '@ryandur/sand';
import {BoardDiagram} from '../BoardDiagram';
import {clocks} from '../clock';
import type {WhyNotPlayed} from '../lichess';
import {turnedBoard} from '../turnedBoard';
import {DeclineReasons} from './DeclineReasons';
import {useChallengeWaiting} from './useChallengeWaiting';
import {waiting} from './waiting';

const tagLook = 'board-tag card club-outlined round-ended caption';

const acceptLook = 'waiting-answer club-dimmable club-pressable borderless rounded-corners paragraph bold reachable';

const declineLook = 'waiting-answer club-dimmable card hairline-outline rounded-corners paragraph attentive reachable';

const yourColorBelow = 'A board set up for a new game, with your color at the bottom';

const notPlayedSaid: Readonly<Record<WhyNotPlayed, string>> = {
  tooFast: 'This game is too fast to play here. You can accept it on Lichess.',
  notStandard: 'This game is not standard chess, so it can’t be played here.'
};

export const WaitingChallenge: FC = () => {
  const {challenge, isAsking, isAcceptHeld, said, accepts, declines} = useChallengeWaiting();
  const {color, clock, isRated, whyNotPlayed} = challenge;
  const whoId = useId();
  return <li className="board-card club-called-out rounded-corners card">
    {color === 'either'
      ? <BoardDiagram className={turnedBoard.withAtTheBottom('white')}/>
      : <BoardDiagram className={turnedBoard.withAtTheBottom(color)} aria-label={yourColorBelow}/>}
    <h4 className="paragraph bold" id={whoId}>{waiting.sentBy(challenge)}</h4>
    <ul className="board-tags" aria-label="The game they propose">
      <li className={tagLook}>online</li>
      <li className={tagLook}><span className="off-screen">you play </span>{color}</li>
      <li className={tagLook}>{clocks.said(clock)}</li>
      {isRated && <li className={tagLook}>rated</li>}
    </ul>
    {has(whyNotPlayed) && <p className="paragraph">{notPlayedSaid[whyNotPlayed]}</p>}
    <section className="waiting-answers">
      {not(has(whyNotPlayed)) && <button type="button" aria-describedby={whoId} aria-disabled={isAcceptHeld}
        onClick={accepts} className={acceptLook}>Accept</button>}
      <button type="button" aria-describedby={whoId} aria-disabled={isAsking}
        onClick={() => declines()} className={declineLook}>Decline</button>
      <DeclineReasons describedBy={whoId}/>
    </section>
    <output className="waiting-said paragraph muted-ink">{said}</output>
  </li>;
};
