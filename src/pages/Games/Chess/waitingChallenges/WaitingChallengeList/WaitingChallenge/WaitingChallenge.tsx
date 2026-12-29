import {FC, useEffect, useEffectEvent, useId} from 'react';
import {has, not} from '@ryandur/sand';
import {clocks} from '@components/chess/clock';
import type {WhyNotPlayed} from '@components/lichess';
import {BoardDiagram} from '../../../BoardDiagram';
import {turnedBoard} from '../../../turnedBoard';
import {useFocusHandedOn} from '../../../useFocusHandedOn';
import {usePlaceForTheFocus} from '../../../usePlaceForTheFocus';
import {DeclineReasons} from './DeclineReasons';
import {useWaitingChallenge} from './useWaitingChallenge';
import {useNextAnswer} from '../../nextAnswer';
import {waiting} from '../../waiting';
import './WaitingChallenge.css';

const yourColorBelow = 'A board set up for a new game, with your color at the bottom';

const notPlayedSaid: Readonly<Record<WhyNotPlayed, string>> = {
  tooFast: 'This game is too fast to play here. You can accept it on Lichess.',
  notStandard: 'This game is not standard chess, so it can’t be played here.'
};

export const WaitingChallenge: FC = () => {
  const {challenge, at, isAsking, isAcceptHeld, said, accepts, declines} = useWaitingChallenge();
  const {color, clock, isRated, whyNotPlayed} = challenge;
  const {isOn, goesOnFrom} = useNextAnswer();
  const firstAnswer = usePlaceForTheFocus();
  const {holds, watched} = useFocusHandedOn(() => goesOnFrom(at));
  const canBePlayedHere = not(has(whyNotPlayed));
  const isNext = isOn(challenge.id);
  // a browser fires no focus event while the player is in another window, so the card given the focus says it holds it
  const takesTheFocus = useEffectEvent((): void => {
    firstAnswer.takesTheFocus();
    holds();
  });

  useEffect(() => {
    if (isNext) takesTheFocus();
  }, [isNext]);

  const whoId = useId();
  return <li className="board-card club-called-out rounded-corners card">
    {color === 'either'
      ? <BoardDiagram className={turnedBoard.withAtTheBottom('white')}/>
      : <BoardDiagram className={turnedBoard.withAtTheBottom(color)} aria-label={yourColorBelow}/>}
    <h4 className="board-title paragraph bold" id={whoId}>{waiting.sentBy(challenge)}</h4>
    <ul className="board-tags" aria-label="The game they propose">
      <li className="board-tag club-tagged">online</li>
      <li className="board-tag club-tagged"><span className="off-screen">you play </span>{color}</li>
      <li className="board-tag club-tagged">{clocks.said(clock)}</li>
      {isRated && <li className="board-tag club-tagged">rated</li>}
    </ul>
    {has(whyNotPlayed) && <p className="not-played-here paragraph">{notPlayedSaid[whyNotPlayed]}</p>}
    <section className="waiting-answers" {...watched}>
      {canBePlayedHere && <button ref={firstAnswer.keeps} type="button" aria-describedby={whoId}
        aria-disabled={isAcceptHeld} onClick={accepts} className="waiting-answer club-dimmable club-pressable">Accept</button>}
      <button ref={canBePlayedHere ? undefined : firstAnswer.keeps} type="button" aria-describedby={whoId}
        aria-disabled={isAsking} onClick={() => declines()} className="waiting-answer club-dimmable card-pressable attentive paragraph">Decline</button>
      <DeclineReasons describedBy={whoId}/>
    </section>
    <output className="waiting-said paragraph muted-ink">{said}</output>
  </li>;
};
