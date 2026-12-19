import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {movesWhenLastPlayedHere, reading, notKeptSaid, notKeptHeard} = useChessGame();
  return <section className="moves-card card club-outlined rounded-corners" aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3 id="chess-moves-name" className="serif sub-title bold">Moves</h3>
      <GameMenu/>
      <p className="moves-card-said paragraph muted-ink">{reading.said()}</p>
      {has(notKeptSaid) && <p className="moves-card-said paragraph muted-ink">{notKeptSaid}</p>}
      <output className="off-screen">{reading.heard()}{notKeptHeard}</output>
    </header>
    <MovesSoFar key={movesWhenLastPlayedHere}/>
  </section>;
};
