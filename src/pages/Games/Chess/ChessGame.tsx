import {FC} from 'react';
import {ChessGameContext} from './Context';
import {ChessSides} from './ChessSides';
import {ChessBoard} from './ChessBoard';
import {ChessFoot} from './ChessFoot';
import './ChessGame.css';

export const ChessGame: FC = () =>
  <ChessGameContext>
    <section className="chess-game" aria-label="A game of chess for two players at this screen">
      <ChessSides/>
      <ChessBoard/>
      <ChessFoot/>
    </section>
  </ChessGameContext>;
