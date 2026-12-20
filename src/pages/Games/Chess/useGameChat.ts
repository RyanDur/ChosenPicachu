import type {ReactNode} from 'react';
import {maybe, not} from '@ryandur/sand';
import {useChessGame, useFollowedGame} from './Context';
import {gameSetUp} from './gameSetUp';
import {Chat} from './lichess';

type ChatWithOpponent = Chat & {readonly opponent: string};

type GameChatRead = {
  readonly hasAField: boolean;
  readonly isFollowedInAnotherTab: boolean;
  readonly whenItCanBeRead: (show: (chat: ChatWithOpponent) => ReactNode) => ReactNode;
};

export const useGameChat = (): GameChatRead => {
  const {kind, reading} = useChessGame();
  const {chat, isFollowedInAnotherTab} = useFollowedGame();
  return {
    hasAField: not(isFollowedInAnotherTab || reading.hasEnded()),
    isFollowedInAnotherTab,
    whenItCanBeRead: show => maybe(chat).and(gameSetUp.personAcross(kind))
      .map(([said, opponent]): ReactNode => show({...said, opponent})).orElse(null)
  };
};
