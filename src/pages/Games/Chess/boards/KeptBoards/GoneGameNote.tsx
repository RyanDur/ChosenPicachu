import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useBoardId} from '../../chessAddress';
import {gameCopies, useGameCopy} from '../gameCopy';
import {unkeptGameText} from './unkeptGameText';
import {useUnopenedGame} from './useUnopenedGame';

export const GoneGameNote: FC = () => {
  const asked = useBoardId();
  const {saysNotKept} = useUnopenedGame();
  const {gameCopy} = useGameCopy();
  const foundNothing = gameCopies.foundNothing(gameCopy);
  const shownForAddress = has(asked) && saysNotKept();
  return <output className={foundNothing && not(shownForAddress) ? 'paragraph bold' : 'off-screen'}>
    {foundNothing && <span key={gameCopies.times(gameCopy)}>{unkeptGameText}</span>}
  </output>;
};
