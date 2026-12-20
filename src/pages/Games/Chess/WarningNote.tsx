import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useChessGame} from './Context';
import {useMovesCard} from './useMovesCard';

export const WarningNote: FC = () => {
  const {warned} = useChessGame();
  const {shown} = useMovesCard();
  return not(shown) && has(warned) && <p className="card-stand-in paragraph muted-ink">{warned}</p>;
};
