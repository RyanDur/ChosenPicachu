import {FC} from 'react';
import {has} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {useStillGame} from '../../game/stillGame';
import {copyings, useCopying} from '../copying';
import {useKeptGames} from '../../keptGames';

type BoardCopyProps = {readonly 'aria-describedby': string};

export const BoardCopy: FC<BoardCopyProps> = described => {
  const {id} = useStillGame();
  const {isAnonymous} = useKeptGames();
  const {whenSignedIn} = usePlayer();
  const {copying} = useCopying();
  const said = copyings.saidOn(copying, id);
  return whenSignedIn(() => isAnonymous(id) && <form className="board-copy">
    <button type="submit" value={id} {...described}
      className="board-link card-pressable attentive paragraph">
      Copy to my boards
    </button>
    <output className={copyings.wasRefused(copying, id) ? 'copy-refused paragraph' : 'off-screen'}>
      {has(said) && <span key={copyings.times(copying)}>{said}</span>}
    </output>
  </form>);
};
