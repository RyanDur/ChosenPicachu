import {maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {ChallengesHeard, IncomingChallenge, WhyNotAnswered} from '../lichess';

type Standing = 'asking' | 'busy' | 'silent';

type Accepting = {readonly id: string; readonly standing: Standing};

export type Waiting = {
  readonly player: string;
  readonly isHeardInAnotherTab: boolean;
  readonly challenges: readonly IncomingChallenge[];
  readonly arrived?: IncomingChallenge;
  readonly triesFailed: number;
  readonly accepting: readonly Accepting[];
  readonly answered: readonly string[];
  readonly opened: string;
  readonly said: string;
};

type About = {readonly player: string; readonly challenge: IncomingChallenge};

type Change =
  | {readonly type: 'told'; readonly player: string; readonly news: ChallengesHeard}
  | About & {readonly type: 'asked'}
  | About & {readonly type: 'accepted'}
  | About & {readonly type: 'notAnswered'; readonly why: WhyNotAnswered};

const initial = (player: string): Waiting => ({
  player, isHeardInAnotherTab: false, challenges: [], triesFailed: 0, accepting: [], answered: [], opened: '', said: ''
});

const about = (held: Waiting, player: string): Waiting => held.player === player ? held : initial(player);

const nameOf = ({challenger}: IncomingChallenge): string => maybe(challenger).orElse('Another player');

const isAccepting = ({accepting}: Waiting, asked: string): boolean => accepting.some(({id}) => id === asked);

const standsAt = (waiting: Waiting, id: string, standing: Standing): Waiting => ({
  ...waiting, accepting: [...waiting.accepting.filter(asked => asked.id !== id), {id, standing}]
});

const stopsAsking = (waiting: Waiting, id: string): Waiting =>
  ({...waiting, accepting: waiting.accepting.filter(asked => asked.id !== id)});

const without = (waiting: Waiting, id: string): Waiting => ({
  ...stopsAsking(waiting, id),
  challenges: waiting.challenges.filter(challenge => challenge.id !== id),
  answered: [...waiting.answered, id]
});

// Lichess answers the request and says the game has started, in either order, and the game opens on the first of them
const opens = (waiting: Waiting, id: string): Waiting =>
  isAccepting(waiting, id) ? {...without(waiting, id), opened: id} : waiting;

const hears = (waiting: Waiting, news: ChallengesHeard): Waiting => unions.caseOf(news, 'type', {
  heardIn: ({tab}): Waiting => ({...initial(waiting.player), isHeardInAnotherTab: tab === 'another'}),
  waiting: ({challenges, arrived, started}): Waiting => {
    const heard = {
      ...waiting,
      triesFailed: 0,
      challenges: challenges.filter(({id}) => not(waiting.answered.includes(id))),
      arrived: maybe(arrived).orElse(challenges.find(({id}) => id === waiting.arrived?.id))
    };
    return maybe(started).map(id => opens(heard, id)).orElse(heard);
  },
  behind: (): Waiting => ({...waiting, triesFailed: waiting.triesFailed + 1}),
  signInEnded: (): Waiting => initial(waiting.player)
});

const isNotAnswered = (waiting: Waiting, challenge: IncomingChallenge, why: WhyNotAnswered): Waiting => {
  const {id} = challenge;
  const stands: Record<WhyNotAnswered, () => Waiting> = {
    busy: () => standsAt(waiting, id, 'busy'),
    silent: () => standsAt(waiting, id, 'silent'),
    gone: () => ({...without(waiting, id), said: `${nameOf(challenge)}’s challenge is no longer there.`}),
    signInEnded: () => stopsAsking(waiting, id),
    signedOut: () => stopsAsking(waiting, id)
  };
  return isAccepting(waiting, id) ? stands[why]() : waiting;
};

const reduce = (held: Waiting, change: Change): Waiting => {
  const waiting = about(held, change.player);
  return unions.caseOf(change, 'type', {
    told: ({news}): Waiting => hears(waiting, news),
    asked: ({challenge}): Waiting => ({...standsAt(waiting, challenge.id, 'asking'), said: ''}),
    accepted: ({challenge}): Waiting => opens(waiting, challenge.id),
    notAnswered: ({challenge, why}): Waiting => isNotAnswered(waiting, challenge, why)
  });
};

const sentBy = (challenge: IncomingChallenge): string => `${nameOf(challenge)} challenges you`;

const arrivalSaid = ({arrived}: Waiting): string => maybe(arrived).map(challenge => `${sentBy(challenge)}.`).orElse('');

const counted = (count: number): string => count === 1 ? '1 challenge waiting' : `${count} challenges waiting`;

// Lichess closes a stream now and then, and the first try after it mostly opens the next
const isBehind = ({triesFailed}: Waiting): boolean => triesFailed > 1;

const standingOf = ({accepting}: Waiting, asked: string) => maybe(accepting.find(({id}) => id === asked));

const isAsking = (waiting: Waiting, id: string): boolean =>
  standingOf(waiting, id).map(({standing}) => standing === 'asking').orElse(false);

const standingSaid: Readonly<Record<Standing, string>> = {
  asking: '',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer. Try again.'
};

export const waiting = {
  initial,
  about,
  reduce,
  told: (player: string, news: ChallengesHeard): Change => ({type: 'told', player, news}),
  asked: (player: string, challenge: IncomingChallenge): Change => ({type: 'asked', player, challenge}),
  accepted: (player: string, challenge: IncomingChallenge): Change => ({type: 'accepted', player, challenge}),
  notAnswered: (player: string, challenge: IncomingChallenge, why: WhyNotAnswered): Change =>
    ({type: 'notAnswered', player, challenge, why}),
  sentBy,
  arrivalSaid,
  counted,
  isBehind,
  isAsking,
  saidOf: (waiting: Waiting, id: string): string =>
    standingOf(waiting, id).map(({standing}) => standingSaid[standing]).orElse('')
};
