import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useChessGame} from './Context';
import {useMovesCard} from './useMovesCard';

export const NotKeptNote: FC = () => {
  const {notKeptSaid} = useChessGame();
  const {shown} = useMovesCard();
  return not(shown) && has(notKeptSaid) && <p className="paragraph muted-ink">{notKeptSaid}</p>;
};
