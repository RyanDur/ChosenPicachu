import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {usePlayer} from '@components/lichess';
import {useKeptGames} from '../../keptGames';
import {gameCopies} from './gameCopies';
import {GameCopyContext} from './gameCopyContext';

export const GameCopyProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs} = usePlayer();
  const player = signedInAs().orElse(undefined);
  const [gameCopy, dispatch] = useReducer(gameCopies.reduce, player, gameCopies.initial);
  const {blocked} = useKeptGames();
  if (gameCopy.player !== player) dispatch(gameCopies.playerChanged({player}));
  if (blocked && gameCopies.hasWords(gameCopy)) dispatch(gameCopies.storageBlocked());
  const heldGameCopy = useMemo(() => ({gameCopy, dispatch}), [gameCopy]);
  return <GameCopyContext.Provider value={heldGameCopy}>{children}</GameCopyContext.Provider>;
};
