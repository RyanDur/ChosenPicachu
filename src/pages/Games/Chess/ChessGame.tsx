import {FC, SyntheticEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {game, Game} from './model';
import {useChessGame} from './Context';
import {boardButtons} from './boardButtons';
import {gameSetUp} from './gameSetUp';
import {ChessSides} from './ChessSides';
import {CardStandIn} from './CardStandIn';
import {ChessBoard} from './ChessBoard';
import {PromotionChoice} from './PromotionChoice';
import {promotionId} from './promotionId';
import {StepThroughTheGame} from './StepThroughTheGame';
import {ChessNote} from './ChessNote';
import {GameDetails} from './GameDetails';
import {chessPlaces} from './chessPlaces';
import {useListFollowingSteps} from './useListFollowingSteps';
import './ChessGame.css';

const standingOf = ({moves, ending}: Game): string =>
  `${moves.length} ${maybe(ending).map(({type}) => type).orElse('going on')}`;

const keepsTheFocus = ({currentTarget: chess, target}: SyntheticEvent<HTMLElement>): void => {
  maybe(target instanceof Element ? target : undefined)
    .mBind(pressed => maybe(pressed.closest('.draw-answer')))
    .map(() => chess.focus({preventScroll: true}));
};

export const ChessGame: FC = () => {
  const {kind, played, heard, dispatch} = useChessGame();
  const followsTheStep = useListFollowingSteps();
  const takesTheMoveBack = ({currentTarget: choice}: SyntheticEvent<HTMLDialogElement>): void => {
    maybe(played.promoting).map(({from}) => {
      dispatch(game.letGo());
      maybe(choice.closest('.chess-game'))
        .mBind(chess => maybe(chess.querySelector('.chess-board')))
        .mBind(board => maybe(board instanceof HTMLFieldSetElement ? board : undefined))
        .mBind(board => boardButtons.on(board, from))
        .map(pawn => pawn.focus());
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
    <GameDetails/>
    <output className="off-screen">{heard}</output>
    <PromotionChoice key={standingOf(played)} id={promotionId} onClose={takesTheMoveBack}/>
  </section>;
};
