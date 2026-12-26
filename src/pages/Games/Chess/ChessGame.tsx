import {FC, SyntheticEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {game, Game} from './model';
import {useChessGame} from './Context';
import {drawAnswerName} from './drawAnswerName';
import {gameSetUp} from './gameSetUp';
import {ChessSides} from './ChessSides';
import {CardStandIn} from './CardStandIn';
import {ChessBoard} from './ChessBoard';
import {PromotionChoice} from './PromotionChoice';
import {promotionId} from './promotionId';
import {StepThroughTheGame} from './StepThroughTheGame';
import {ChessNote} from './ChessNote';
import {MovesCard} from './MovesCard';
import {GameChat} from './GameChat';
import {gameDetailsId} from './gameDetailsId';
import {chessPlaces} from './chessPlaces';
import {useListFollowingSteps} from './useListFollowingSteps';
import './GameDetails.css';
import './ChessGame.css';

const standingOf = ({moves, ending}: Game): string =>
  `${moves.length} ${maybe(ending).map(({type}) => type).orElse('going on')}`;

const keepsTheFocus = ({currentTarget: chess, target}: SyntheticEvent<HTMLElement>): void => {
  if (target instanceof HTMLButtonElement && target.name === drawAnswerName) chess.focus({preventScroll: true});
};

export const ChessGame: FC = () => {
  const {kind, played, heard, focusOnTheBoard, dispatch} = useChessGame();
  const followsTheStep = useListFollowingSteps();
  const takesTheMoveBack = (): void => {
    maybe(played.promoting).map(({from}) => {
      dispatch(game.letGo());
      focusOnTheBoard.sends(from);
    });
  };
  return <section className={classes.of('chess-game', gameSetUp.namesAround(kind))}
    id={chessPlaces.gameRegion} tabIndex={-1} aria-label={gameSetUp.gameNamed(kind)}
    onClick={event => {
      followsTheStep(event);
      keepsTheFocus(event);
    }} onChange={followsTheStep}>
    <ChessSides/>
    <ChessBoard/>
    <StepThroughTheGame/>
    <CardStandIn/>
    <ChessNote/>
    <section id={gameDetailsId} className="game-details">
      <MovesCard/>
      <GameChat/>
    </section>
    <output className="off-screen">{heard}</output>
    <PromotionChoice key={standingOf(played)} id={promotionId} onClose={takesTheMoveBack}/>
  </section>;
};
