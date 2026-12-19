import {FC} from 'react';
import {gameMenuId} from './gameMenuId';
import {movesCardId} from './movesCardId';
import {useMovesCard} from './useMovesCard';

export const MovesCardFold: FC = () => {
  const {shown, hideOrShow} = useMovesCard();
  return <button type="button" aria-expanded={shown} aria-controls={movesCardId} onClick={hideOrShow}
    popoverTarget={gameMenuId} popoverTargetAction="hide"
    className="moves-card-fold club-pressable hairline-outline rounded-corners paragraph bold reachable">
    {shown ? 'Hide details' : 'Show details'}</button>;
};
