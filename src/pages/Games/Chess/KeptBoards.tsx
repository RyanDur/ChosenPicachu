import {FC} from 'react';
import {empty, has, not} from '@ryandur/sand';
import {Shelf} from './kept';
import {KeptBoard} from './KeptBoard';
import {openedGame} from './openedGame';

const unreadableSaid = (count: number): string => count === 1
  ? 'One kept game could not be read, so it is not listed.'
  : `${count} kept games could not be read, so they are not listed.`;

export const KeptBoards: FC<Shelf> = ({games, unreadable}) => {
  const finished = games.filter(openedGame.hasEnded);
  const going = games.filter(kept => not(openedGame.hasEnded(kept)));
  return <>
    <p className="caption">{empty(games)
      ? 'No games are kept in this browser yet. A game you start is kept here when you leave it.'
      : 'Games kept in this browser. Everyone who uses this browser can see them.'}</p>
    {has(unreadable) && <p className="caption">{unreadableSaid(unreadable.length)}</p>}
    {has(games) && <ul className="kept-boards" aria-label="Boards">
      {[...going, ...finished].map(kept => <KeptBoard key={kept.id} {...kept}/>)}
    </ul>}
  </>;
};
