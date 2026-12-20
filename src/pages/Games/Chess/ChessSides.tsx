import {FC} from 'react';
import {has} from '@ryandur/sand';
import {classes} from '@components';
import {useChessGame} from './Context';
import {SideClock} from './SideClock';
import {gameSetUp} from './gameSetUp';
import {usePlayer} from './lichess';
import {Side} from './model';
import {standingLook} from './standingLook';
import {useMovesCard} from './useMovesCard';
import './ChessSides.css';

export const ChessSides: FC = () => {
  const {kind, reading} = useChessGame();
  const {signedInAs} = usePlayer();
  const {shown} = useMovesCard();
  const besideLook = classes.of(standingLook, reading.hasEnded() && 'card-stand-in');
  const besideTheName = (side: Side): string => {
    if (reading.isToMove(side)) return 'to move';
    if (shown) return '';
    if (reading.isWonBy(side)) return 'wins';
    return reading.isDrawn() ? 'draw' : '';
  };
  return <ul className="chess-sides" aria-label="The two sides">
    {gameSetUp.seats(kind, signedInAs().orElse('You')).map(({side, name, color}) => {
      const beside = besideTheName(side);
      return <li key={side} className="chess-side bold"><span className="chess-side-said">{name}{
        has(color) && <> <span className="caption muted-ink">{color}</span></>}{
        has(beside) && <> <span className={besideLook}>{beside}</span></>}</span>{
        has(kind.clock) && <> <SideClock side={side} clock={kind.clock}/></>}</li>;
    })}
  </ul>;
};
