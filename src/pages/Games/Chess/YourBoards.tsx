import {FC, useId} from 'react';
import {empty, has} from '@ryandur/sand';
import {useKeptGames} from './kept';
import {StillGame} from './Context';
import {KeptBoard} from './KeptBoard';
import {openedGame} from './openedGame';
import {usePlayer} from './lichess';

export const YourBoards: FC = () => {
  const headingId = useId();
  const {yours} = useKeptGames();
  const {whenSignedIn} = usePlayer();
  return whenSignedIn(() => <section className="boards-listed" aria-labelledby={headingId}>
    <h4 className="paragraph bold" id={headingId}>Your boards</h4>
    <p className="caption">Games you played at this screen while signed in. This browser keeps them, and shows them
      only while you are signed in.</p>
    {empty(yours) && <p className="caption">None yet. A game you play at this screen while signed in is kept
      here.</p>}
    {has(yours) && <ul className="kept-boards" aria-labelledby={headingId}>
      {openedGame.stillGoingFirst(yours).map(({id}) => <StillGame key={id} id={id}><KeptBoard/></StillGame>)}
    </ul>}
  </section>);
};
