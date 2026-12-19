import {FC} from 'react';
import {has} from '@ryandur/sand';
import {BackThroughTheGame} from './BackThroughTheGame';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {played, movesWhenLastPlayedHere, reading, moveShown, heard, notKeptSaid} = useChessGame();
  return <section className="moves-card card club-outlined rounded-corners" aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif sub-title bold">Moves</span>{reading.hasEnded() &&
        <> <span className="paragraph muted-ink">{moveShown} of {played.moves.length}</span></>}</h3>
      <GameMenu/>
      <p className="moves-card-said paragraph muted-ink">{reading.said()}</p>
      {has(notKeptSaid) && <p className="moves-card-said paragraph muted-ink">{notKeptSaid}</p>}
      <output className="off-screen">{heard}</output>
    </header>
    <MovesSoFar key={movesWhenLastPlayedHere}/>
    {reading.hasEnded() && <BackThroughTheGame/>}
  </section>;
};
