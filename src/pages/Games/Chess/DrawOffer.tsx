import {FC} from 'react';
import {useChessGame} from './Context';
import {gameSetUp} from './gameSetUp';
import './DrawOffer.css';

export const DrawOffer: FC = () => {
  const {kind, draw, region} = useChessGame();
  const answers = (answer: () => void) => (): void => {
    answer();
    region.takesTheFocus();
  };
  return draw.isOffered && <section className="draw-offer club-outlined club-grounded rounded-corners">
    <p className="paragraph" role="alert">
      <strong className="bold">{gameSetUp.opponentNamed(kind)}</strong> offers a draw.</p>
    <section className="draw-answers">
      <button type="button" onClick={answers(draw.accepts)}
        className="draw-answer club-pressable borderless rounded-corners paragraph bold reachable">Accept</button>
      <button type="button" onClick={answers(draw.declines)}
        className="draw-answer card hairline-outline rounded-corners paragraph attentive reachable">Decline</button>
    </section>
  </section>;
};
