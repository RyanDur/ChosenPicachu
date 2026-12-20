import {FC, PropsWithChildren, useReducer} from 'react';
import {useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledAt} from '@navigation/settled';
import {useNewGame} from '../useNewGame';
import {useWrittenOnceStill} from '../useWrittenOnceStill';
import {friendTyped} from './friendTyped';
import {NewGameFriend} from './theNewGameFriend';

export const NewGameFriendContext: FC<PropsWithChildren> = ({children}) => {
  const {friend: written, forFriend} = useNewGame();
  const location = useLocation();
  const {key: visit} = location;
  const settledAt = useSettledAt();
  const [typed, dispatch] = useReducer(friendTyped.reduce, visit, friendTyped.initial);
  if (typed.visit !== visit) dispatch(friendTyped.addressChanged(visit));
  const {unwritten} = typed;

  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(forFriend);
  };
  useWrittenOnceStill(writes, unwritten);

  return <NewGameFriend.Provider value={{
    friend: maybe(unwritten).orElse(written),
    types: name => dispatch(friendTyped.changedTo(name)),
    leavesTheField: writes
  }}>{children}</NewGameFriend.Provider>;
};
