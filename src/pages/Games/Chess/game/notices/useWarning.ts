import {maybe} from '@ryandur/sand';
import {LagReason} from '@components/lichess';
import {useFollowedGame} from '../followedGame';
import {useGameReading} from '../gameReading';
import {useKeepFailureWords} from '../openGame';
import {joinedSentences} from './joinedSentences';

const behindSaid: Readonly<Record<LagReason, string>> = {
  silent: 'Lichess stopped answering, so this board may be behind. Trying again.',
  busy: 'Lichess is busy, so this board may be behind. Trying again in a minute.'
};

type Warning = {readonly said: string; readonly heard: string};

export const useWarning = (): Warning => {
  const notKept = useKeepFailureWords();
  const {behind} = useFollowedGame();
  const hasEnded = useGameReading().hasEnded();
  const mayBeBehind = maybe(hasEnded ? undefined : behind).map(why => behindSaid[why]).orElse('');
  return {
    said: joinedSentences.of(notKept.said, mayBeBehind),
    heard: joinedSentences.of(notKept.heard, mayBeBehind)
  };
};
