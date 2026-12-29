import {FC, ReactNode} from 'react';
import {has} from '@ryandur/sand';
import {classes} from '@components';
import {unions} from '@components/unions';
import {Side} from '@components/chess';
import {usePlayer} from '@components/lichess';
import {useChessGame} from '../../game';
import {SideClock} from './SideClock';
import {gameSetUp} from '../../gameSetUp';
import {useMovesCard} from '../../useMovesCard';
import '../../chessStanding.css';
import './ChessSides.css';

const toMove = 'to move';

export const ChessSides: FC = () => {
  const {kind, reading} = useChessGame();
  const {signedInAs} = usePlayer();
  const {shown} = useMovesCard();
  const besideTheName = (side: Side): string => {
    if (reading.isToMove(side)) return toMove;
    if (shown) return '';
    if (reading.isWonBy(side)) return 'wins';
    return reading.isDrawn() ? 'draw' : '';
  };
  return <ul className="chess-sides" aria-label="The two sides">
    {gameSetUp.seats(kind, signedInAs().orElse('You')).map(({side, name, color}) => {
      const beside = besideTheName(side);
      const standing = has(beside) && <> <span
        className={classes.of('chess-standing club-marked caption', reading.hasEnded() && 'card-stand-in')}>{beside}</span></>;
      return <li key={side} className="chess-side bold">{unions.caseOf(kind, {
        local: (): ReactNode => <><span className="chess-side-said">{name}{standing}</span> <SideClock side={side}/></>,
        online: (): ReactNode => <><span className="chess-side-said">{name}</span>
          <span className="chess-side-turn"> <span className="caption muted-ink">{color}</span>
            <span className="room-for-the-standing caption-before"
              data-words={toMove}>{standing}</span> <SideClock side={side}/></span></>
      })}</li>;
    })}
  </ul>;
};
