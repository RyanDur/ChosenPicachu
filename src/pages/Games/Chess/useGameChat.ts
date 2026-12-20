import type {ReactNode} from 'react';
import {maybe} from '@ryandur/sand';
import {useChessGame, useFollowedGame} from './Context';
import {gameSetUp} from './gameSetUp';
import {Chat} from './lichess';

type ChatWithOpponent = Chat & {readonly opponent: string};

type GameChatRead = {
  readonly whenItCanBeRead: (show: (chat: ChatWithOpponent) => ReactNode) => ReactNode;
};

export const useGameChat = (): GameChatRead => {
  const {kind} = useChessGame();
  const {chat} = useFollowedGame();
  return {
    whenItCanBeRead: show => maybe(chat).and(gameSetUp.personAcross(kind))
      .map(([said, opponent]): ReactNode => show({...said, opponent})).orElse(null)
  };
};
