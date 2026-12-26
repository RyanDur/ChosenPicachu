import {FC} from 'react';
import {useChessGame} from './Context';
import {drawAnswerName} from './drawAnswerName';
import {gameSetUp} from './gameSetUp';
import './DrawOffer.css';

export const DrawOffer: FC = () => {
  const {kind, draw} = useChessGame();
  return draw.isOffered && <section className="draw-offer club-outlined club-grounded rounded-corners">
    <p className="paragraph" role="alert">
      <strong className="bold">{gameSetUp.opponentNamed(kind)}</strong> offers a draw.</p>
    <section className="draw-answers">
      <button type="button" name={drawAnswerName} onClick={draw.accepts}
        className="draw-answer club-pressable borderless rounded-corners paragraph bold reachable">Accept</button>
      <button type="button" name={drawAnswerName} onClick={draw.declines}
        className="draw-answer card hairline-outline rounded-corners paragraph attentive reachable">Decline</button>
    </section>
  </section>;
};
