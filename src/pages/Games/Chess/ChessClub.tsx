import {FC} from 'react';
import * as schema from 'schemawax';
import {maybe, Maybe} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {game} from './model';
import {KeptGame, NotKept, Shelf, useShelf} from './kept';
import {ChessGameContext} from './Context';
import {ChessDashboard} from './ChessDashboard';
import {ChessGame} from './ChessGame';
import {gamePlaces} from './gamePlaces';
import {KeptBoards} from './KeptBoards';
import {openedGame} from './openedGame';
import './ChessClub.css';

const boardParam = {'games-board': schema.string};

const blockedSaid = 'This browser does not let this site keep games. You can still play, but a game is gone when you leave it.';

const gameOn = ({games}: Shelf, asked: string): Maybe<KeptGame> => maybe(games.find(({id}) => id === asked));

const whyNotOpened = ({unreadable}: Shelf, asked: string): string => unreadable.includes(asked)
  ? 'That game could not be read.'
  : 'That game is not kept in this browser.';

const nothingKept: Shelf = {games: [], unreadable: []};

const Opened: FC = () => {
  const {'games-board': asked = ''} = useDecodedSearchParams(boardParam);
  const read = useShelf();
  const shelf = read.mBind(found => found.either((kept): Maybe<Shelf> => maybe(kept), () => maybe<Shelf>(undefined)))
    .orElse(nothingKept);
  if (asked === gamePlaces.newGame) return <ChessGameContext opened={game.start}><ChessGame/></ChessGameContext>;
  return gameOn(shelf, asked).map(kept =>
    <ChessGameContext key={kept.id} opened={openedGame.from(kept)}><ChessGame/></ChessGameContext>).orElse(
    <ChessDashboard>
      {read.map(found => <>
        {asked && <p className="paragraph bold">{whyNotOpened(shelf, asked)}</p>}
        <h3 className="serif sub-title bold">Boards</h3>
        {found.either(
          (kept: Shelf) => <KeptBoards {...kept}/>,
          (_: NotKept) => <p className="caption">{blockedSaid}</p>
        )}
      </>).orNull()}
    </ChessDashboard>
  );
};

export const ChessClub: FC = () =>
  <article className="chess-club club-grounded" aria-labelledby="chess-club-name">
    <header className="chess-club-head club-filled inverse-ink">
      <h2 className="serif sub-title bold" id="chess-club-name">Chess club</h2>
    </header>
    <Opened/>
  </article>;
