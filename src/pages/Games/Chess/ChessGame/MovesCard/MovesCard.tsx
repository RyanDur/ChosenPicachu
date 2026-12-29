import {FC} from 'react';
import {has} from '@ryandur/sand';
import {BackThroughTheGame} from './BackThroughTheGame';
import {useChessGame} from '../../Context';
import {DrawOffer} from '../DrawOffer';
import {GameMenu} from '../../gameMenu';
import {gameSetUp} from '../../gameSetUp';
import {MenuChoiceContext} from '../../gameMenu/menuChoice';
import {MovesSoFar} from './MovesSoFar';
import './MovesCard.css';

export const MovesCard: FC = () => {
  const {kind, played, movesMadeHere, reading, moveShown, warned, draw} = useChessGame();
  return <section className="moves-card card club-outlined rounded-corners"
    aria-labelledby="chess-moves-name">
    <header className="moves-card-head">
      <h3><span id="chess-moves-name" className="serif-heading">Moves</span>{reading.hasEnded() &&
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
