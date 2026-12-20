import {FC, SyntheticEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {game, Game} from './model';
import {useChessGame} from './Context';
import {boardButtons} from './boardButtons';
import {gameSetUp} from './gameSetUp';
import {ChessSides} from './ChessSides';
import {ChessBoard} from './ChessBoard';
import {PromotionChoice} from './PromotionChoice';
import {promotionId} from './promotionId';
import {StepThroughTheGame} from './StepThroughTheGame';
import {ChessNote} from './ChessNote';
import {WarningNote} from './WarningNote';
import {MovesCard} from './MovesCard';
import {chessPlaces} from './chessPlaces';
import {useListFollowingSteps} from './useListFollowingSteps';
import './ChessGame.css';

const standingOf = ({moves, ending}: Game): string =>
  `${moves.length} ${maybe(ending).map(({type}) => type).orElse('going on')}`;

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
  const namesAround = gameSetUp.sideAtTheBottom(kind).map(() => 'names-around-the-board').orElse('');
  return <section className={classes.of('chess-game', namesAround)} id={chessPlaces.gameRegion} tabIndex={-1}
    aria-label={gameSetUp.gameNamed(kind)} onClick={followsTheStep} onChange={followsTheStep}>
    <ChessSides/>
    <ChessBoard/>
    <StepThroughTheGame/>
    <WarningNote/>
    <ChessNote/>
    <MovesCard/>
    <output className="off-screen">{heard}</output>
    <PromotionChoice key={standingOf(played)} id={promotionId} onClose={takesTheMoveBack}/>
  </section>;
};
