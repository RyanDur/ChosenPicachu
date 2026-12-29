import {FC, useId} from 'react';
import {empty, has} from '@ryandur/sand';
import {useKeptGames} from '../../keptGames';
import {StillGameProvider} from '../../game/stillGame';
import {KeptBoard} from './KeptBoard';
import {openedGame} from '../../openedGame';

export const AnonymousBoards: FC = () => {
  const headingId = useId();
  const {anonymous, unreadable} = useKeptGames();
  return <section className="boards-listed" aria-labelledby={headingId}>
    <h4 className="paragraph bold" id={headingId}>Anonymous boards on this browser</h4>
    <p className="caption">Games played at this screen while signed out. Everyone who uses this browser can see them,
      play them back and remove them.</p>
    {empty(anonymous) && empty(unreadable) && <p className="caption">None yet.</p>}
    {has(anonymous) && <ul className="board-cards kept-boards" aria-labelledby={headingId}>
      {openedGame.stillGoingFirst(anonymous).map(id =>
        <StillGameProvider key={id} id={id}><KeptBoard/></StillGameProvider>)}
    </ul>}
  </section>;
};
