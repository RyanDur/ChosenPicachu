import {FC, useEffect, useRef} from 'react';
import {has, maybe} from '@ryandur/sand';
import {BackThroughTheGame} from './BackThroughTheGame';
import {useChessGame} from './Context';
import {DrawOffer} from './DrawOffer';
import {GameMenu} from './GameMenu';
import {gameSetUp} from './gameSetUp';
import {MenuChoiceContext} from './menuChoice';
import {movesInTheList} from './movesInTheList';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {kind, played, movesMadeHere, reading, moveShown, playing, warned, draw} = useChessGame();
  const movesCard = useRef<HTMLElement>(null);

  useEffect(() => {
    maybe(playing ? movesCard.current : undefined).map(card => movesInTheList.bringsIntoView(card, moveShown));
  }, [playing, moveShown]);

  return <section ref={movesCard} className="moves-card card club-outlined rounded-corners"
    aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif sub-title bold">Moves</span>{reading.hasEnded() &&
        <> <span className="paragraph muted-ink">{moveShown} of {played.moves.length}</span></>}</h3>
      <MenuChoiceContext><GameMenu/></MenuChoiceContext>
      <p className="moves-card-said paragraph muted-ink">{gameSetUp.said(kind, reading, draw.said)}</p>
      {has(warned) && <p className="moves-card-said paragraph muted-ink">{warned}</p>}
      <DrawOffer/>
    </header>
    <MovesSoFar key={movesMadeHere}/>
    {reading.hasEnded() && <BackThroughTheGame/>}
  </section>;
};
