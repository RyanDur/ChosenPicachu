import {FC} from 'react';
import {has} from '@ryandur/sand';
import {classes} from '@components';
import {useChessGame} from './Context';
import {Side} from './model';
import {standingLook} from './standingLook';
import {useMovesCard} from './useMovesCard';
import './ChessSides.css';

export const ChessSides: FC = () => {
  const {reading} = useChessGame();
  const {shown} = useMovesCard();
  const besideLook = classes.of(standingLook, reading.hasEnded() && 'card-stand-in');
  const besideTheName = (side: Side): string => {
    if (reading.isToMove(side)) return 'to move';
    if (shown) return '';
    if (reading.isWonBy(side)) return 'wins';
    return reading.isDrawn() ? 'draw' : '';
  };
  const besideWhite = besideTheName('white');
  const besideBlack = besideTheName('black');
  return <ul className="chess-sides" aria-label="The two sides">
    <li className="chess-side bold">White{has(besideWhite) && <> <span className={besideLook}>{besideWhite}</span></>}</li>
    <li className="chess-side bold">Black{has(besideBlack) && <> <span className={besideLook}>{besideBlack}</span></>}</li>
  </ul>;
};
