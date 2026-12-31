import {not} from '@ryandur/sand';
import {reducers, store} from '@components/store';
import {HTTPError} from '@transport';
import {challengeLines, IncomingChallenge, ChallengeLine} from './challengeLines';
import {LineVerdict, openStream, LagReason, StreamWaits} from '../openStream';
import {IncomingChallengeChange, incomingChallengeChange} from './incomingChallengeChange';

type ChallengesListed = {
  readonly type: 'challengesListed';
  readonly challenges: readonly IncomingChallenge[];
  readonly arrived?: IncomingChallenge;
  readonly started?: string;
};

type FellBehind = {readonly type: 'fellBehind'; readonly why: LagReason};

type SignInEnded = {readonly type: 'signInEnded'};

export type ChallengeListNews = ChallengesListed | FellBehind | SignInEnded;

type ChallengeStreamRequest = StreamWaits & {
  readonly lichess: string;
  readonly token: string;
  readonly player: string;
};

type Listing = 'first' | 'again' | 'whole';

type ChallengeList = {
  readonly challenges: readonly IncomingChallenge[];
  readonly sentSinceOpening: readonly string[];
  readonly listing: Listing;
};

const initial: ChallengeList = {challenges: [], sentSinceOpening: [], listing: 'first'};

const holds = ({challenges}: ChallengeList, id: string): boolean => challenges.some(challenge => challenge.id === id);

const reduce = reducers.from<ChallengeList, IncomingChallengeChange>({
  sent: (list, {challenge}): ChallengeList => ({
    ...list,
    challenges: holds(list, challenge.id) ? list.challenges : [...list.challenges, challenge],
    sentSinceOpening: [...list.sentSinceOpening, challenge.id]
  }),
  gone: (list, {id}): ChallengeList => ({
    ...list, challenges: list.challenges.filter(challenge => challenge.id !== id)
  }),
  listCompleted: (list): ChallengeList => ({
    ...list, listing: 'whole', challenges: list.challenges.filter(({id}) => list.sentSinceOpening.includes(id))
  }),
  dropped: (list): ChallengeList => ({
    ...list, sentSinceOpening: [], listing: list.listing === 'first' ? 'first' : 'again'
  })
});

const refusals: Partial<Record<HTTPError, SignInEnded>> = {[HTTPError.UNAUTHORIZED]: {type: 'signInEnded'}};

const listen = (
  {lichess, token, player, rest, timeouts, after}: ChallengeStreamRequest, tell: (news: ChallengeListNews) => void
): () => void => {
  const waiting = store<ChallengeList, IncomingChallengeChange>({slice: {initial, reduce}});

  const tells = (news: Pick<ChallengesListed, 'arrived' | 'started'> = {}): void =>
    tell({type: 'challengesListed', challenges: waiting.state.challenges, ...news});

  const isSent = ({challenge, isNew}: ChallengeLine): void => {
    const arrives = not(holds(waiting.state, challenge.id)) && (isNew || waiting.state.listing !== 'first');
    waiting.dispatch(incomingChallengeChange.sent({challenge}));
    tells(arrives ? {arrived: challenge} : {});
  };

  const isGone = (id: string, news?: Pick<ChallengesListed, 'started'>): void => {
    if (not(holds(waiting.state, id))) return;
    waiting.dispatch(incomingChallengeChange.gone({id}));
    tells(news);
  };

  const hears = (line: string): LineVerdict => {
    if (challengeLines.isListWhole(line)) {
      if (waiting.state.listing === 'whole') return 'goes on';
      waiting.dispatch(incomingChallengeChange.listCompleted());
      tells();
      return 'settles';
    }
    challengeLines.sentIn(line, player).map(isSent);
    challengeLines.takenBackIn(line).map(id => isGone(id));
    challengeLines.startedIn(line).map(id => isGone(id, {started: id}));
    return 'goes on';
  };

  const stream = openStream.listen<SignInEnded>(
    {address: `${lichess}/api/stream/event`, token, rest, timeouts, after, refusals},
    {
      hears,
      behind: why => {
        waiting.dispatch(incomingChallengeChange.dropped());
        tell({type: 'fellBehind', why});
      },
      refused: tell
    }
  );
  return stream.letsGo;
};

export const incomingChallenges = {listen};
