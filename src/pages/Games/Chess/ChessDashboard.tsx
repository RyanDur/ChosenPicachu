import {FC, PropsWithChildren} from 'react';
import {CarriedLink} from '@navigation/carried-link';
import {BoardPicture} from './BoardPicture';
import {gamePlaces} from './gamePlaces';
import './ChessDashboard.css';

export const ChessDashboard: FC<PropsWithChildren> = ({children}) =>
  <section className="chess-dashboard" aria-label="Games">
    <h3 className="serif sub-title bold" id={gamePlaces.playHeading} tabIndex={-1}>Play</h3>
    <article className="board-card new-board card club-outlined rounded-corners">
      <BoardPicture moves={[]}/>
      <h4 className="paragraph bold">Two players at this screen</h4>
      <p className="paragraph muted-ink">White sits at the left and Black at the right.
        The game is kept in this browser, so you can leave it and come back.</p>
      <CarriedLink className="board-link club-pressable rounded-corners paragraph bold reachable"
        to={gamePlaces.toGame(gamePlaces.newGame)}>Start a game</CarriedLink>
    </article>
    {children}
  </section>;
