import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useKeptGames} from '../../keptGames';
import {usePlayer} from '../../lichess';
import {copyings} from './copyings';
import {TheCopying} from './theCopying';

export const CopyingContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs} = usePlayer();
  const player = signedInAs().orElse(undefined);
  const [copying, dispatch] = useReducer(copyings.reduce, player, copyings.initial);
  const {blocked} = useKeptGames();
  if (copying.player !== player) dispatch(copyings.playerChanged({player}));
  if (blocked && copyings.hasWords(copying)) dispatch(copyings.gamesBlocked());
  const theCopying = useMemo(() => ({copying, dispatch}), [copying]);
  return <TheCopying.Provider value={theCopying}>{children}</TheCopying.Provider>;
};
