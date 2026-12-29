import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {usePlayer} from '@components/lichess';
import {useKeptGames} from '../../keptGames';
import {copyings} from './copyings';
import {CopyingContext} from './copyingContext';

export const CopyingProvider: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs} = usePlayer();
  const player = signedInAs().orElse(undefined);
  const [copying, dispatch] = useReducer(copyings.reduce, player, copyings.initial);
  const {blocked} = useKeptGames();
  if (copying.player !== player) dispatch(copyings.playerChanged({player}));
  if (blocked && copyings.hasWords(copying)) dispatch(copyings.gamesBlocked());
  const heldCopying = useMemo(() => ({copying, dispatch}), [copying]);
  return <CopyingContext.Provider value={heldCopying}>{children}</CopyingContext.Provider>;
};
