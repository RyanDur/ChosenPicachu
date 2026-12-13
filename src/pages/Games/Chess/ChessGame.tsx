import {FC, useReducer} from 'react';
import {game} from './model';
import {ChessBoard} from './ChessBoard';

export const ChessGame: FC = () => {
  const [played, dispatch] = useReducer(game.reduce, game.start);
  return <section className="chess-game" aria-label="A game of chess for two players at this screen">
    <ChessBoard place={played.place} onPlaceMoved={to => dispatch(game.placeMoved(to))}/>
  </section>;
};
