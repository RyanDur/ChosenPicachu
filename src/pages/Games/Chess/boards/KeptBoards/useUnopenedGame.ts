import {ReactNode} from 'react';
import {Maybe, maybe, nothing, some} from '@ryandur/sand';
import {usePlayer} from '@components/lichess';
import {GameRefusal, AnswerStanding, useFollowedGame} from '../../game/followedGame';
import {useKeptGames} from '../../keptGames';
import {unkeptGameText} from './unkeptGameText';
import {useBoardId} from '../../chessAddress';

const unreadableSaid = 'That game could not be read.';

const unansweredSaid: Readonly<Record<AnswerStanding, string>> = {
  asking: 'Asking Lichess for this game.',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer, so this game is not open. Try again in a minute.'
};

const refusedSaid: Readonly<Record<GameRefusal, string>> = {
  notFound: 'That game is not one of yours.',
  tooFast: 'That game is too fast to open here. You can open it on Lichess.',
  notStandard: 'That game is not standard chess from the usual start, so this page can’t open it.',
  unreadable: unreadableSaid
};

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const signInFirst = 'Sign in to open that game.';

type UnopenedGame = {
  readonly waitsOnLichess: boolean;
  readonly saysNotKept: () => boolean;
  readonly whenSaid: (show: (why: string) => ReactNode) => ReactNode;
};

export const useUnopenedGame = (): UnopenedGame => {
  const asked = useBoardId();
  const {blocked, isAnothers, unreadable} = useKeptGames();
  const {isOnLichess, unanswered, refused} = useFollowedGame();
  const {signedInAs} = usePlayer();
  const isReadable = unreadable.every(id => id !== asked);
  const waitsOnLichess = isReadable && isOnLichess;
  const said = (): Maybe<string> => {
    if (waitsOnLichess) return some(signedInAs()
      .map(() => maybe(refused).map(why => refusedSaid[why]).orElse(unansweredSaid[unanswered]))
      .orElse(signInFirst));
    if (blocked) return nothing();
    if (isReadable) return some(isAnothers(asked) ? anothersSaid : unkeptGameText);
    return some(unreadableSaid);
  };
  return {
    waitsOnLichess,
    saysNotKept: () => said().map(why => why === unkeptGameText).orElse(false),
    whenSaid: show => said().map(show).orNull()
  };
};
