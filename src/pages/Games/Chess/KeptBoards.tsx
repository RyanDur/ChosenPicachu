import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useKeptGames} from './kept';
import {StillGame} from './Context';
import {KeptBoard} from './KeptBoard';
import {chessPlaces} from './chessPlaces';
import {openedGame} from './openedGame';
import {useBoardAsked} from './useBoardAsked';

const blockedSaid = 'This browser does not let this site keep games. ' +
  'You can still play, but a game is gone when you leave it.';

const keptSaid = 'Games kept in this browser. Everyone who uses this browser can see them.';

const noneKeptSaid = 'No games are kept in this browser yet. ' +
  'A game you start is kept here from its first move, so you can leave it and come back.';

const unreadableSaid = (count: number): string => count === 1
  ? 'One kept game could not be read, so it is not listed.'
  : `${count} kept games could not be read, so they are not listed.`;

export const KeptBoards: FC = () => {
  const {asked} = useBoardAsked();
  return useKeptGames().whenRead(({games, unreadable, saying}) => {
    const finished = games.filter(openedGame.hasEnded);
    const going = games.filter(kept => not(openedGame.hasEnded(kept)));
    return <section className="dashboard-part" aria-labelledby={chessPlaces.boardsHeading}>
      <h3 className="serif sub-title bold" id={chessPlaces.boardsHeading}>Boards</h3>
      {has(asked) && <p className="paragraph bold">{unreadable.includes(asked)
        ? 'That game could not be read.'
        : 'That game is not kept in this browser.'}</p>}
      <p className="caption">{saying({noneKept: noneKeptSaid, someKept: keptSaid, blocked: blockedSaid})}</p>
      {has(unreadable) && <p className="caption">{unreadableSaid(unreadable.length)}</p>}
      {has(games) && <ul className="kept-boards" aria-label="Boards">
        {[...going, ...finished].map(({id}) => <StillGame key={id} id={id}><KeptBoard id={id}/></StillGame>)}
      </ul>}
    </section>;
  });
};
