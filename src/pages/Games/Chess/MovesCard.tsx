import {FC, useEffect, useRef} from 'react';
import {has, maybe} from '@ryandur/sand';
import {BackThroughTheGame} from './BackThroughTheGame';
import {useChessGame} from './Context';
import {GameMenu} from './GameMenu';
import {gameSetUp} from './gameSetUp';
import {movesCardId} from './movesCardId';
import {movesInTheList} from './movesInTheList';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {kind, played, movesWhenLastPlayedHere, reading, moveShown, playing, notKeptSaid} = useChessGame();
  const movesCard = useRef<HTMLElement>(null);

  useEffect(() => {
    maybe(playing ? movesCard.current : undefined).map(card => movesInTheList.bringsIntoView(card, moveShown));
  }, [playing, moveShown]);

  return <section ref={movesCard} id={movesCardId} className="moves-card card club-outlined rounded-corners"
    aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif sub-title bold">Moves</span>{reading.hasEnded() &&
        <> <span className="paragraph muted-ink">{moveShown} of {played.moves.length}</span></>}</h3>
      <GameMenu/>
      <p className="moves-card-said paragraph muted-ink">{gameSetUp.said(kind, reading)}</p>
      {has(notKeptSaid) && <p className="moves-card-said paragraph muted-ink">{notKeptSaid}</p>}
    </header>
    <MovesSoFar key={movesWhenLastPlayedHere}/>
    {reading.hasEnded() && <BackThroughTheGame/>}
  </section>;
};
