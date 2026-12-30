import {FC} from 'react';
import {useChessGame} from '../../game';
import {useGameFocus} from '../../game/gameFocus';
import {gameWords} from '../../gameWords';
import './DrawOffer.css';

export const DrawOffer: FC = () => {
  const {kind, draw} = useChessGame();
  const {region} = useGameFocus();
  const answers = (answer: () => void) => (): void => {
    answer();
    region.takesFocus();
  };
  return draw.isOffered && <section className="draw-offer club-outlined club-grounded rounded-corners">
    <p className="draw-offer-said paragraph" role="alert">
      <strong className="bold">{gameWords.opponentNamed(kind)}</strong> offers a draw.</p>
    <section className="draw-answers">
      <button type="button" onClick={answers(draw.accepts)}
        className="draw-answer club-pressable">Accept</button>
      <button type="button" onClick={answers(draw.declines)}
        className="draw-answer card-pressable attentive paragraph">Decline</button>
    </section>
  </section>;
};
