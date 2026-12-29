import {FC, useId} from 'react';
import {empty, has} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {useKeptGames} from '../../keptGames';
import {StillGameProvider} from '../../game/stillGame';
import {KeptBoard} from './KeptBoard';
import {useOnlineGames} from '../../onlineGames';
import {openedGame} from '../../openedGame';

export const OwnBoards: FC = () => {
  const headingId = useId();
  const {yours} = useKeptGames();
  const {going, finished, areAllHere, said} = useOnlineGames();
  const {whenSignedIn} = usePlayer();
  const boards = openedGame.stillGoingFirst(yours, {going, finished});
  return whenSignedIn(() => <section className="boards-listed" aria-labelledby={headingId}>
    <h4 className="paragraph bold" id={headingId}>Your boards</h4>
    <p className="caption">Games you play while signed in, shown only while you are signed in. This browser keeps games
      for two players. Lichess keeps your online games, and your newest are listed here.</p>
    <output className={has(said) ? 'caption' : 'off-screen'}>{said}</output>
    {areAllHere && empty(boards) && <p className="caption">None yet. Start a game while you are signed in, and it is
      listed here.</p>}
    {has(boards) && <ul className="board-cards kept-boards" aria-labelledby={headingId}>
      {boards.map(id => <StillGameProvider key={id} id={id}><KeptBoard/></StillGameProvider>)}
    </ul>}
  </section>);
};
