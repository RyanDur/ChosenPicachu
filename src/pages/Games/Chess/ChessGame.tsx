import {FC, SyntheticEvent} from 'react';
import {maybe} from '@ryandur/sand';
import {game} from './model';
import {useChessGame} from './Context';
import {boardButtons} from './boardButtons';
import {ChessSides} from './ChessSides';
import {ChessBoard} from './ChessBoard';
import {PromotionChoice} from './PromotionChoice';
import {TurnedAwayReason} from './TurnedAwayReason';
import {MovesCard} from './MovesCard';
import './ChessGame.css';

const promotionId = 'chess-promotion';

export const ChessGame: FC = () => {
  const {played, dispatch} = useChessGame();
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
  return <section className="chess-game" aria-label="A game of chess for two players at this screen">
    <ChessSides/>
    <ChessBoard promotion={promotionId}/>
    <TurnedAwayReason/>
    <MovesCard/>
    <PromotionChoice id={promotionId} onClose={takesTheMoveBack}/>
  </section>;
};
