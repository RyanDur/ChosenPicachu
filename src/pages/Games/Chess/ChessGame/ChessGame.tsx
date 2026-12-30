import {FC} from 'react';
import {maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {game, Game} from '@components/chess';
import {useChessGame} from '../game';
import {gameKind} from '../gameKind';
import {gameWords} from '../gameWords';
import {ChessSides} from './ChessSides';
import {MovesCardStandIn} from './MovesCardStandIn';
import {ChessBoard} from './ChessBoard';
import {PromotionChoice} from './PromotionChoice';
import {promotionId} from './promotionId';
import {GameStepper} from './GameStepper';
import {ChessNote} from './ChessNote';
import {MovesCard} from './MovesCard';
import {GameChat} from '../chat/GameChat';
import {gameDetailsId} from '../gameDetailsId';
import {chessPlaces} from '../chessAddress';
import './ChessGame.css';

const standingOf = ({moves, ending}: Game): string =>
  `${moves.length} ${maybe(ending).map(({type}) => type).orElse('going on')}`;

export const ChessGame: FC = () => {
  const {kind, played, heard, focusOnTheBoard, region, dispatch} = useChessGame();
  const takesTheMoveBack = (): void => {
    maybe(played.promoting).map(({from}) => {
      dispatch(game.letGo());
      focusOnTheBoard.sends(from);
    });
  };
  return <section ref={region.keeps}
    className={classes.of('chess-game', not(gameKind.isPlayedHere(kind)) && 'names-around-the-board')}
    id={chessPlaces.gameRegion} tabIndex={-1} aria-label={gameWords.regionName(kind)}>
    <ChessSides/>
    <ChessBoard/>
    <GameStepper/>
    <MovesCardStandIn/>
    <ChessNote/>
    <section id={gameDetailsId} className="game-details">
      <MovesCard/>
      <GameChat/>
    </section>
    <output className="off-screen">{heard}</output>
    <PromotionChoice key={standingOf(played)} id={promotionId} onClose={takesTheMoveBack}/>
  </section>;
};
