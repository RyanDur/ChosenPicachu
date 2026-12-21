import {FC} from 'react';
import {GameChat} from './GameChat';
import {gameDetailsId} from './gameDetailsId';
import {MovesCard} from './MovesCard';
import './GameDetails.css';

export const GameDetails: FC = () => <section id={gameDetailsId} className="game-details">
  <MovesCard/>
  <GameChat/>
</section>;
