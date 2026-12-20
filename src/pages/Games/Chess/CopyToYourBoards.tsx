import {FC} from 'react';
import {has} from '@ryandur/sand';
import {useChessGame} from './Context';
import {copyings, useCopying} from './copying';
import {useKeptGames} from './kept';
import {usePlayer} from './lichess';

type CopyToYourBoardsProps = {readonly 'aria-describedby': string};

export const CopyToYourBoards: FC<CopyToYourBoardsProps> = described => {
  const {id} = useChessGame();
  const {isAnonymous} = useKeptGames();
  const {whenSignedIn} = usePlayer();
  const {copying} = useCopying();
  const said = copyings.saidOn(copying, id);
  return whenSignedIn(() => isAnonymous(id) && <form className="board-copy">
    <button type="submit" value={id} {...described}
      className="board-link card hairline-outline rounded-corners paragraph attentive reachable">
      Copy to my boards
    </button>
    <output className={copyings.wasRefused(copying, id) ? 'copy-refused paragraph' : 'off-screen'}>
      {has(said) && <span key={copyings.times(copying)}>{said}</span>}
    </output>
  </form>);
};
