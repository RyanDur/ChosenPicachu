import {FC, SyntheticEvent} from 'react';
import {classes} from '@components';
import {Modal} from '@components/Modal';
import {game, pieces} from './model';
import {useChessGame} from './Context';
import {pieceLook} from './pieceLook';
import './PromotionChoice.css';

type PromotionChoiceProps = {
  id: string;
  onClose: (event: SyntheticEvent<HTMLDialogElement>) => void;
};

export const PromotionChoice: FC<PromotionChoiceProps> = ({id, onClose}) => {
  const {played, dispatch} = useChessGame();
  const piece = classes.of(pieceLook.of(game.turn(played)), 'choice-sized');
  const asked = `${id}-asked`;
  return <Modal id={id} className="chess-promotion-panel card rounded-corners lifted veiled ink" aria-labelledby={asked}
    onClose={onClose}>
    <fieldset className="chess-promotions borderless">
      <legend className="chess-promotions-asked">
        <h2 className="serif sub-title bold" id={asked}>The pawn becomes a</h2>
      </legend>
      {pieces.promotions.map(kind =>
        <button type="button" key={kind} commandfor={id} command="close" onClick={() => dispatch(game.became({kind}))}
          className="chess-promotion light-wood pointer-ringed hairline-outline rounded-corners caption ink attentive reachable">
          <span className={piece} aria-hidden="true">{pieces.glyphOf(kind)}</span>
          {pieces.promotionNamed(kind)}
        </button>)}
    </fieldset>
    <button type="button" className="chess-taken-back club-linked unfilled borderless rounded-corners paragraph attentive reachable"
      commandfor={id} command="close">Take the move back</button>
  </Modal>;
};
