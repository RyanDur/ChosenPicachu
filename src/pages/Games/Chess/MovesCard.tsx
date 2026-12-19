import {FC} from 'react';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {played, reading} = useChessGame();
  return <section className="moves-card card club-outlined rounded-corners" aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3 id="chess-moves-name" className="serif sub-title bold">Moves</h3>
      <GameMenu/>
      <p className="moves-card-said paragraph muted-ink">{reading.said()}</p>
      <output className="off-screen">{reading.heard()}</output>
    </header>
    <MovesSoFar key={played.moves.length}/>
  </section>;
};
