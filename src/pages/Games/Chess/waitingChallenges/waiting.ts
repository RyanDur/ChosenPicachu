import {Maybe, maybe, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import type {ChallengeStreamNews} from '@components/lichess';
import type {DeclineReason, IncomingChallenge, AnswerFailure} from '@components/lichess/challenges';

type Standing = 'asking' | 'busy' | 'silent';

export type Answer = 'accept' | 'decline';

type Asked = {readonly id: string; readonly answer: Answer; readonly standing: Standing};

export type Waiting = {
  readonly player?: string;
  readonly isHeardInAnotherTab: boolean;
  readonly challenges: readonly IncomingChallenge[];
  readonly arrived?: IncomingChallenge;
  readonly triesFailed: number;
  readonly asked: readonly Asked[];
  readonly answered: readonly string[];
  readonly opened: string;
  readonly said: string;
};

type About = {readonly player?: string; readonly challenge: IncomingChallenge};

export type WaitingChange =
  | {readonly type: 'told'; readonly player?: string; readonly news: ChallengeStreamNews}
  | {readonly type: 'playerLeft'; readonly player?: string}
  | About & {readonly type: 'asked'; readonly answer: Answer}
  | About & {readonly type: 'accepted'}
  | About & {readonly type: 'declined'; readonly reason?: DeclineReason}
  | About & {readonly type: 'notAnswered'; readonly why: AnswerFailure};

const noChallenge: IncomingChallenge = {id: '', color: 'either', isRated: false};

const initial = (player?: string): Waiting => ({
  player, isHeardInAnotherTab: false, challenges: [], triesFailed: 0, asked: [], answered: [], opened: '', said: ''
});

const about = (held: Waiting, player?: string): Waiting => held.player === player ? held : initial(player);

const nameOf = ({challenger}: IncomingChallenge, withoutOne: string): string => maybe(challenger).orElse(withoutOne);

const askedOf = ({asked}: Waiting, challengeId: string): Maybe<Asked> =>
  maybe(asked.find(({id}) => id === challengeId));

const isAccepting = (waiting: Waiting, id: string): boolean =>
  askedOf(waiting, id).map(({answer}) => answer === 'accept').orElse(false);

const stopsAsking = (waiting: Waiting, challengeId: string): Waiting =>
  ({...waiting, asked: waiting.asked.filter(({id}) => id !== challengeId)});

const asks = (waiting: Waiting, asked: Asked): Waiting =>
  ({...waiting, asked: [...stopsAsking(waiting, asked.id).asked, asked]});

const without = (waiting: Waiting, id: string): Waiting => ({
  ...stopsAsking(waiting, id),
  challenges: waiting.challenges.filter(challenge => challenge.id !== id),
  answered: [...waiting.answered, id]
});

// Lichess answers the request and says the game has started, in either order, and the game opens on the first of them
const opens = (waiting: Waiting, id: string): Waiting =>
  isAccepting(waiting, id) ? {...without(waiting, id), opened: id} : waiting;

const hears = reducers.from<Waiting, ChallengeStreamNews>({
  heardIn: (waiting, {tab}): Waiting => ({...initial(waiting.player), isHeardInAnotherTab: tab === 'another'}),
  challengesListed: (waiting, {challenges, arrived, started}): Waiting => {
    const heard = {
      ...waiting,
      triesFailed: 0,
      challenges: challenges.filter(({id}) => not(waiting.answered.includes(id))),
      arrived: maybe(arrived).orElse(challenges.find(({id}) => id === waiting.arrived?.id))
    };
    return maybe(started).map(id => opens(heard, id)).orElse(heard);
  },
  fellBehind: (waiting): Waiting => ({...waiting, triesFailed: waiting.triesFailed + 1}),
  signInEnded: (waiting): Waiting => initial(waiting.player)
});

const isNotAnswered = (
  waiting: Waiting, asked: Asked, challenge: IncomingChallenge, why: AnswerFailure
): Waiting => {
  const {id} = challenge;
  const stands: Record<AnswerFailure, () => Waiting> = {
    busy: () => asks(waiting, {...asked, standing: 'busy'}),
    silent: () => asks(waiting, {...asked, standing: 'silent'}),
    gone: () => ({
      ...without(waiting, id), said: `${nameOf(challenge, 'Another player')}’s challenge is no longer there.`
    }),
    signInEnded: () => stopsAsking(waiting, id),
    signedOut: () => stopsAsking(waiting, id)
  };
  return stands[why]();
};

const reasonTold: Readonly<Record<DeclineReason, string>> = {
  later: '“maybe later”',
  tooFast: 'the clock is too fast for you',
  tooSlow: 'the clock is too slow for you'
};

const declinedSaid = (challenge: IncomingChallenge, reason?: DeclineReason): string => {
  const told = maybe(reason).map(given => `, and they were told ${reasonTold[given]}`).orElse('');
  return `You declined ${nameOf(challenge, 'another player')}’s challenge${told}.`;
};

const changed = reducers.from<Waiting, WaitingChange>({
  told: (waiting, {news}): Waiting => hears(waiting, news),
  playerLeft: (): Waiting => initial(),
  asked: (waiting, {challenge: {id}, answer}): Waiting =>
    ({...asks(waiting, {id, answer, standing: 'asking'}), said: ''}),
  accepted: (waiting, {challenge}): Waiting => opens(waiting, challenge.id),
  declined: (waiting, {challenge, reason}): Waiting =>
    ({...without(waiting, challenge.id), said: declinedSaid(challenge, reason)}),
  notAnswered: (waiting, {challenge, why}): Waiting => askedOf(waiting, challenge.id)
    .map(asked => isNotAnswered(waiting, asked, challenge, why)).orElse(waiting)
});

const reduce = (held: Waiting, waitingChange: WaitingChange): Waiting =>
  waitingChange.type === 'told' || waitingChange.player === held.player
    ? changed(about(held, waitingChange.player), waitingChange)
    : held;

const sentBy = (challenge: IncomingChallenge): string => `${nameOf(challenge, 'Another player')} challenges you`;

const counted = (count: number): string => count === 1 ? '1 challenge waiting' : `${count} challenges waiting`;

// Lichess closes a stream now and then, and the first try after it mostly opens the next
const isBehind = ({triesFailed}: Waiting): boolean => triesFailed > 1;

const isAsking = (waiting: Waiting, id: string): boolean =>
  askedOf(waiting, id).map(({standing}) => standing === 'asking').orElse(false);

const waitsOnAnAccept = ({asked}: Waiting): boolean =>
  asked.some(({answer, standing}) => answer === 'accept' && standing === 'asking');

const standingSaid: Readonly<Record<Standing, string>> = {
  asking: '',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer. Try again.'
};

const change = actions.creatorsOf<WaitingChange>();

export const waiting = {
  noChallenge,
  initial,
  about,
  reduce,
  told: change('told'),
  playerLeft: change('playerLeft'),
  asked: change('asked'),
  accepted: change('accepted'),
  declined: change('declined'),
  notAnswered: change('notAnswered'),
  sentBy,
  counted,
  isBehind,
  isAsking,
  waitsOnAnAccept,
  saidOf: (waiting: Waiting, id: string): string =>
    askedOf(waiting, id).map(({standing}) => standingSaid[standing]).orElse('')
};
