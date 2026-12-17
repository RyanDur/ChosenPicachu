import {FC} from 'react';
import {ChessGameContext} from './Context';
import {ChessBoard} from './ChessBoard';

export const ChessGame: FC = () =>
  <ChessGameContext>
    <section className="chess-game" aria-label="A game of chess for two players at this screen">
      <p className="chess-sides">
        <strong className="bold">White</strong>
        <strong className="bold">Black</strong>
      </p>
      <ChessBoard/>
    </section>
  </ChessGameContext>;
