import {FC} from 'react';
import {gameDetailsId} from './gameDetailsId';
import {useMovesCard} from './useMovesCard';

export const MovesCardFold: FC = () => {
  const {shown, hideOrShow} = useMovesCard();
  return <button type="button" aria-expanded={shown} aria-controls={gameDetailsId} onClick={hideOrShow}
    className="moves-card-fold club-pressable hairline-outline rounded-corners paragraph bold reachable">
    {shown ? 'Hide details' : 'Show details'}</button>;
};
