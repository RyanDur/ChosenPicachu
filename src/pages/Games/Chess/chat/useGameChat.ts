import type {ReactNode} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useChessGame} from '../Context';
import {useFollowedGame} from '../Context/followed';
import {gameSetUp} from '../gameSetUp';
import {Chat} from '../lichess';

type ChatWithOpponent = Chat & {readonly opponent: string};

type GameChatRead = {
  readonly canBeRead: boolean;
  readonly hasAField: boolean;
  readonly isFollowedInAnotherTab: boolean;
  readonly whenItCanBeRead: (show: (chat: ChatWithOpponent) => ReactNode) => ReactNode;
};

export const useGameChat = (): GameChatRead => {
  const {kind, reading} = useChessGame();
  const {chat, isFollowedInAnotherTab} = useFollowedGame();
  const read = maybe(chat).and(gameSetUp.personAcross(kind));
  return {
    canBeRead: read.map(() => true).orElse(false),
    hasAField: not(isFollowedInAnotherTab || reading.hasEnded()),
    isFollowedInAnotherTab,
    whenItCanBeRead: show =>
      read.map(([said, opponent]): ReactNode => show({...said, opponent})).orElse(null)
  };
};
