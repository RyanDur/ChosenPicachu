import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useChessGame} from './Context';
import {Side} from './model';
import {toMoveLook} from './toMoveLook';
import {useDetails} from './useDetails';
import './ChessSides.css';

export const ChessSides: FC = () => {
  const {reading} = useChessGame();
  const {shown} = useDetails();
  const besideTheName = (side: Side): string => {
    if (reading.isToMove(side)) return 'to move';
    if (shown) return '';
    if (reading.isWonBy(side)) return 'wins';
    return reading.isDrawn() ? 'draw' : '';
  };
  const besideWhite = besideTheName('white');
  const besideBlack = besideTheName('black');
  return <ul className="chess-sides" aria-label="The two sides, left to right">
    <li className="chess-side bold">White{has(besideWhite) && <> <span className={toMoveLook}>{besideWhite}</span></>}</li>
    <li className="chess-side bold">Black{has(besideBlack) && <> <span className={toMoveLook}>{besideBlack}</span></>}</li>
  </ul>;
};
