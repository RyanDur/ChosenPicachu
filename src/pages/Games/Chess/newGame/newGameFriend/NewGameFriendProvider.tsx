import {FC, PropsWithChildren, useReducer} from 'react';
import {useLocation} from 'react-router';
import {maybe} from '@ryandur/sand';
import {useSettledCheck} from '@navigation/settled';
import {useNewGame} from '../../chessAddress';
import {useWrittenOnceStill} from '../../useWrittenOnceStill';
import {friendTyped} from './friendTyped';
import {NewGameFriendContext} from './newGameFriendContext';

export const NewGameFriendProvider: FC<PropsWithChildren> = ({children}) => {
  const {friend: written, forFriend} = useNewGame();
  const location = useLocation();
  const {key: visit} = location;
  const settledAt = useSettledCheck();
  const [typed, dispatch] = useReducer(friendTyped.reduce, visit, friendTyped.initial);
  if (typed.visit !== visit) dispatch(friendTyped.addressChanged({visit, written}));
  const {unwritten} = typed;

  const writesTheAddress = (name: string): void => {
    dispatch(friendTyped.written({name}));
    forFriend(name);
  };
  const writes = (): void => {
    if (settledAt(location)) maybe(unwritten).map(writesTheAddress);
  };
  useWrittenOnceStill(writes, unwritten);

  return <NewGameFriendContext.Provider value={{
    friend: maybe(unwritten).orElse(written),
    types: name => dispatch(friendTyped.changedTo({name})),
    leavesTheField: writes
  }}>{children}</NewGameFriendContext.Provider>;
};
