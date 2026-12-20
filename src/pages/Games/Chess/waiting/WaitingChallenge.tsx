import {FC, useId} from 'react';
import {has, not} from '@ryandur/sand';
import {BoardDiagram} from '../BoardDiagram';
import {clocks} from '../clock';
import type {IncomingChallenge, WhyNotPlayed} from '../lichess';
import {turnedBoard} from '../turnedBoard';
import {useWaiting} from './useWaiting';
import {waiting} from './waiting';

const tagLook = 'board-tag card club-outlined round-ended caption';

const yourColorBelow = 'A board set up for a new game, with your color at the bottom';

const notPlayedSaid: Readonly<Record<WhyNotPlayed, string>> = {
  tooFast: 'This game is too fast to play here. You can accept it on Lichess.',
  notStandard: 'This game is not standard chess, so it can’t be played here.'
};

type WaitingChallengeProps = {readonly challenge: IncomingChallenge};

export const WaitingChallenge: FC<WaitingChallengeProps> = ({challenge}) => {
  const {id, color, clock, isRated, whyNotPlayed} = challenge;
  const {held, accepts} = useWaiting();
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
    {not(has(whyNotPlayed)) && <section className="waiting-answers">
      <button type="button" aria-describedby={whoId} aria-disabled={waiting.isAsking(held, id)}
        onClick={() => accepts(challenge)}
        className="waiting-answer club-pressable borderless rounded-corners paragraph bold reachable">Accept</button>
    </section>}
    <output className="waiting-said paragraph muted-ink">{waiting.saidOf(held, id)}</output>
  </li>;
};
