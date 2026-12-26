import {FC, useEffect, useEffectEvent, useId} from 'react';
import {has, not} from '@ryandur/sand';
import {BoardDiagram} from '../BoardDiagram';
import {boardTagLook} from '../boardTagLook';
import {clocks} from '../clock';
import type {WhyNotPlayed} from '../lichess';
import {turnedBoard} from '../turnedBoard';
import {useFocusHandedOn} from '../useFocusHandedOn';
import {usePlaceForTheFocus} from '../usePlaceForTheFocus';
import {declineLook} from './declineLook';
import {DeclineReasons} from './DeclineReasons';
import {useChallengeWaiting} from './useChallengeWaiting';
import {useNextAnswer} from './useNextAnswer';
import {waiting} from './waiting';

const acceptLook = 'waiting-answer club-dimmable club-pressable borderless rounded-corners paragraph bold reachable';

const yourColorBelow = 'A board set up for a new game, with your color at the bottom';

const notPlayedSaid: Readonly<Record<WhyNotPlayed, string>> = {
  tooFast: 'This game is too fast to play here. You can accept it on Lichess.',
  notStandard: 'This game is not standard chess, so it can’t be played here.'
};

export const WaitingChallenge: FC = () => {
  const {challenge, at, isAsking, isAcceptHeld, said, accepts, declines} = useChallengeWaiting();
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
      <li className={boardTagLook}>online</li>
      <li className={boardTagLook}><span className="off-screen">you play </span>{color}</li>
      <li className={boardTagLook}>{clocks.said(clock)}</li>
      {isRated && <li className={boardTagLook}>rated</li>}
    </ul>
    {has(whyNotPlayed) && <p className="not-played-here paragraph">{notPlayedSaid[whyNotPlayed]}</p>}
    <section className="waiting-answers" {...watched}>
      {canBePlayedHere && <button ref={firstAnswer.keeps} type="button" aria-describedby={whoId}
        aria-disabled={isAcceptHeld} onClick={accepts} className={acceptLook}>Accept</button>}
      <button ref={canBePlayedHere ? undefined : firstAnswer.keeps} type="button" aria-describedby={whoId}
        aria-disabled={isAsking} onClick={() => declines()} className={declineLook}>Decline</button>
      <DeclineReasons describedBy={whoId}/>
    </section>
    <output className="waiting-said paragraph muted-ink">{said}</output>
  </li>;
};
