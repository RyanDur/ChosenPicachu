import {maybe} from '@ryandur/sand';
import {Refused, Unanswered, useFollowedGame} from './Context';
import {useKeptGames} from './kept';
import {usePlayer} from './lichess';
import {notKeptSaid} from './notKeptSaid';
import {useBoardAsked} from './useBoardAsked';

const unreadableSaid = 'That game could not be read.';

const unansweredSaid: Readonly<Record<Unanswered, string>> = {
  asking: 'Asking Lichess for this game.',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer, so this game is not open. Try again in a minute.'
};

const refusedSaid: Readonly<Record<Refused, string>> = {
  notFound: 'That game is not one of yours.',
  tooFast: 'That game is too fast to open here. You can open it on Lichess.',
  againstAPerson: 'That game is against a person. This page opens only games against the computer.',
  notStandard: 'That game is not standard chess from the usual start, so this page can’t open it.',
  unreadable: unreadableSaid
};

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const signInFirst = 'Sign in to open that game.';

export const useWhyNotOpened = () => {
  const {asked} = useBoardAsked();
  const {isAnothers, unreadable} = useKeptGames();
  const {isOnLichess, unanswered, refused} = useFollowedGame();
  const {signedInAs} = usePlayer();
  const isReadable = unreadable.every(id => id !== asked);
  const waitsOnLichess = isReadable && isOnLichess;
  const said = (): string => {
    if (waitsOnLichess) return signedInAs()
      .map(() => maybe(refused).map(why => refusedSaid[why]).orElse(unansweredSaid[unanswered]))
      .orElse(signInFirst);
    if (isReadable) return isAnothers(asked) ? anothersSaid : notKeptSaid;
    return unreadableSaid;
  };
  return {said: said(), waitsOnLichess};
};
