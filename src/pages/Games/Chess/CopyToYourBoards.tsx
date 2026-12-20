import {FC, useState} from 'react';
import {useChessGame} from './Context';
import {useKeptGames} from './kept';
import {usePlayer} from './lichess';

type Answer = {readonly times: number; readonly refused: boolean};

type CopyToYourBoardsProps = {readonly 'aria-describedby': string};

export const CopyToYourBoards: FC<CopyToYourBoardsProps> = described => {
  const {id} = useChessGame();
  const {copy, isAnonymous} = useKeptGames();
  const {whenSignedIn} = usePlayer();
  const [{times, refused}, setAnswer] = useState<Answer>({times: 0, refused: false});
  const copies = (): void => {
    const nowRefused = copy(id).either(() => false, () => true);
    setAnswer(before => ({times: before.times + 1, refused: nowRefused}));
  };
  return whenSignedIn(() => isAnonymous(id) && <>
    <button type="button" onClick={copies} {...described}
      className="board-link card hairline-outline rounded-corners paragraph attentive reachable">
      Copy to my boards
    </button>
    <output className={refused ? 'copy-refused paragraph' : 'off-screen'}>
      {times > 0 && <span key={times}>{refused
        ? 'This browser did not let this site copy the game.'
        : 'Copied to your boards.'}</span>}
    </output>
  </>);
};
