import {useFollowedGame} from './Context';
import {useKeptGames} from './kept';
import {usePlayer} from './lichess';
import {notKeptSaid} from './notKeptSaid';
import {useBoardAsked} from './useBoardAsked';

const unansweredSaid = {
  asking: 'Asking Lichess for this game.',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer, so this game is not open. Try again in a minute.',
  notFound: 'There is no game against the computer at this address.'
} as const;

const anothersSaid = 'That game is kept for the player who played it. Sign in as that player to open it.';

const signInFirst = 'This game is on Lichess. Sign in to open it.';

export const useWhyNotOpened = () => {
  const {asked} = useBoardAsked();
  const {isAnothers, unreadable} = useKeptGames();
  const {isOnLichess, unanswered} = useFollowedGame();
  const {signedInAs} = usePlayer();
  const isReadable = unreadable.every(id => id !== asked);
  const waitsOnLichess = isReadable && isOnLichess;
  const said = (): string => {
    if (waitsOnLichess) return signedInAs().map(() => unansweredSaid[unanswered]).orElse(signInFirst);
    if (isReadable) return isAnothers(asked) ? anothersSaid : notKeptSaid;
    return 'That game could not be read.';
  };
  return {said: said(), waitsOnLichess};
};
