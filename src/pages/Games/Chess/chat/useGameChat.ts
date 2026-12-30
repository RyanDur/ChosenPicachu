import type {ReactNode} from 'react';
import {maybe, not} from '@ryandur/sand';
import {Chat} from '@components/lichess/followedGame';
import {useGameReading} from '../game/gameReading';
import {useOpenGame} from '../game/openGame';
import {useFollowedGame} from '../game/followedGame';
import {gameKind} from '../gameKind';

type OpponentChat = Chat & {readonly opponent: string};

type GameChatRead = {
  readonly canBeRead: boolean;
  readonly hasField: boolean;
  readonly isFollowedInAnotherTab: boolean;
  readonly whenItCanBeRead: (show: (chat: OpponentChat) => ReactNode) => ReactNode;
};

export const useGameChat = (): GameChatRead => {
  const {kind} = useOpenGame();
  const reading = useGameReading();
  const {chat, isFollowedInAnotherTab} = useFollowedGame();
  const read = maybe(chat).and(gameKind.personAcross(kind));
  return {
    canBeRead: read.map(() => true).orElse(false),
    hasField: not(isFollowedInAnotherTab || reading.hasEnded()),
    isFollowedInAnotherTab,
    whenItCanBeRead: show =>
      read.map(([said, opponent]): ReactNode => show({...said, opponent})).orElse(null)
  };
};
