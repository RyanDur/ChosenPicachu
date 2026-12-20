import {FC} from 'react';
import {BoardDiagram} from '../BoardDiagram';
import {clocks} from '../clock';
import type {IncomingChallenge} from '../lichess';
import {turnedBoard} from '../turnedBoard';
import {waiting} from './waiting';

const tagLook = 'board-tag card club-outlined round-ended caption';

const yourColorBelow = 'A board set up for a new game, with your color at the bottom';

type WaitingChallengeProps = {readonly challenge: IncomingChallenge};

export const WaitingChallenge: FC<WaitingChallengeProps> = ({challenge}) => {
  const {color, clock, isRated} = challenge;
  return <li className="board-card club-called-out rounded-corners card">
    {color === 'either'
      ? <BoardDiagram className={turnedBoard.withAtTheBottom('white')}/>
      : <BoardDiagram className={turnedBoard.withAtTheBottom(color)} aria-label={yourColorBelow}/>}
    <h4 className="paragraph bold">{waiting.sentBy(challenge)}</h4>
    <ul className="board-tags" aria-label="The game they propose">
      <li className={tagLook}>online</li>
      <li className={tagLook}><span className="off-screen">you play </span>{color}</li>
      <li className={tagLook}>{clocks.said(clock)}</li>
      {isRated && <li className={tagLook}>rated</li>}
    </ul>
  </li>;
};
