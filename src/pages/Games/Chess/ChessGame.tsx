import {FC, SyntheticEvent} from 'react';
import {has, maybe, not} from '@ryandur/sand';
import {classes} from '@components';
import {game, Game} from './model';
import {useChessGame} from './Context';
import {boardButtons} from './boardButtons';
import {ChessSides} from './ChessSides';
import {ChessBoard} from './ChessBoard';
import {PromotionChoice} from './PromotionChoice';
import {promotionId} from './promotionId';
import {ChessNote} from './ChessNote';
import {HowToReachTheMenu} from './HowToReachTheMenu';
import {NotKeptNote} from './NotKeptNote';
import {MovesCard} from './MovesCard';
import {chessPlaces} from './chessPlaces';
import {useMovesCard} from './useMovesCard';
import './ChessGame.css';

const standingOf = ({moves, ending}: Game): string =>
  `${moves.length} ${maybe(ending).map(({type}) => type).orElse('going on')}`;

export const ChessGame: FC = () => {
  const {played, reading, heard, dispatch} = useChessGame();
  const {shown} = useMovesCard();
  const claimSaid = reading.claimSaid();
  const claimHeard = has(claimSaid) && heard.endsWith(claimSaid);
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
  return <section className={classes.of('chess-game', not(shown) && 'moves-card-away')} id={chessPlaces.gameRegion} tabIndex={-1}
    aria-label="A game of chess for two players at this screen">
    <ChessSides/>
    <ChessBoard/>
    <NotKeptNote/>
    <ChessNote/>
    <MovesCard/>
    <output className="off-screen">{heard}{claimHeard && <HowToReachTheMenu/>}</output>
    <PromotionChoice key={standingOf(played)} id={promotionId} onClose={takesTheMoveBack}/>
  </section>;
};
