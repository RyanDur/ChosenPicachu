import {maybe} from '@ryandur/sand';
import {LagReason} from '@components/lichess';
import {useKeptGames} from '../../keptGames';
import {useFollowedGame} from '../followedGame';
import {useGameReading} from '../gameReading';
import {keepFailures, useOpenGame} from '../openGame';
import {joinedSentences} from './joinedSentences';

const behindSaid: Readonly<Record<LagReason, string>> = {
  silent: 'Lichess stopped answering, so this board may be behind. Trying again.',
  busy: 'Lichess is busy, so this board may be behind. Trying again in a minute.'
};

type Warning = {readonly said: string; readonly heard: string};

export const useWarning = (): Warning => {
  const open = useOpenGame();
  const keptSoFar = useKeptGames().isKept(open.id);
  const {behind} = useFollowedGame();
  const hasEnded = useGameReading().hasEnded();
  const mayBeBehind = maybe(hasEnded ? undefined : behind).map(why => behindSaid[why]).orElse('');
  return {
    said: joinedSentences.of(keepFailures.said(open, keptSoFar), mayBeBehind),
    heard: joinedSentences.of(keepFailures.heard(open, keptSoFar), mayBeBehind)
  };
};
