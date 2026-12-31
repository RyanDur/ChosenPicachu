import type {ReactNode} from 'react';
import {maybe, not} from '@ryandur/sand';
import {Chat, MissingLinesReason} from '@components/lichess/followedGame';
import {useGameReading} from '../game/gameReading';
import {useOpenGame} from '../game/openGame';
import {useFollowedGame} from '../game/followedGame';
import {gameKind} from '../gameKind';

type OpponentChat = Omit<Chat, 'missing'> & {readonly opponent: string; readonly missingSaid: string};

type GameChatRead = {
  readonly canBeRead: boolean;
  readonly hasField: boolean;
  readonly isFollowedInAnotherTab: boolean;
  readonly whenItCanBeRead: (show: (chat: OpponentChat) => ReactNode) => ReactNode;
};

const reasonSaid: Record<MissingLinesReason, string> = {
  busy: 'Lichess is busy, so earlier lines may be missing.',
  silent: 'Lichess did not answer, so earlier lines may be missing.',
  unreadable: 'Lichess sent something unreadable, so earlier lines may be missing.'
};

export const useGameChat = (): GameChatRead => {
  const {kind} = useOpenGame();
  const reading = useGameReading();
  const {chat, isFollowedInAnotherTab} = useFollowedGame();
  const read = maybe(chat).and(gameKind.personAcross(kind));
  return {
    canBeRead: not(read.isNothing),
    hasField: not(isFollowedInAnotherTab || reading.hasEnded()),
    isFollowedInAnotherTab,
    whenItCanBeRead: show =>
      read.map(([{missing, ...said}, opponent]): ReactNode =>
        show({...said, opponent, missingSaid: maybe(missing).map(why => reasonSaid[why]).orElse('')})).orElse(null)
  };
};
