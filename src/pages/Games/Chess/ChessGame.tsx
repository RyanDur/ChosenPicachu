import {FC} from 'react';
import {ChessGameContext} from './Context';
import {ChessBoard} from './ChessBoard';

export const ChessGame: FC = () =>
  <ChessGameContext>
    <section className="chess-game" aria-label="A game of chess for two players at this screen">
      <ul className="chess-sides" aria-label="The two sides, left to right">
        <li className="bold">White</li>
        <li className="bold">Black</li>
      </ul>
      <ChessBoard/>
    </section>
  </ChessGameContext>;
