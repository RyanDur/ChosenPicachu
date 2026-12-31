import {Maybe, maybe, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import type {DeclineReason, IncomingChallenge, AnswerFailure, ChallengeStreamNews} from '@components/lichess/challenges';

type Standing = 'asking' | 'busy' | 'silent';

export type Answer = 'accept' | 'decline';

type SentAnswer = {readonly id: string; readonly answer: Answer; readonly standing: Standing};

export type AnswerOutcome =
  | {readonly type: 'declined'; readonly challenge: IncomingChallenge; readonly reason?: DeclineReason}
  | {readonly type: 'gone'; readonly challenge: IncomingChallenge};

export type ChallengeInbox = {
  readonly player?: string;
  readonly isHeardInAnotherTab: boolean;
  readonly challenges: readonly IncomingChallenge[];
  readonly arrived?: IncomingChallenge;
  readonly triesFailed: number;
  readonly asked: readonly SentAnswer[];
  readonly answered: readonly string[];
  readonly opened: string;
  readonly outcome?: AnswerOutcome;
};

type PlayerChallenge = {readonly player?: string; readonly challenge: IncomingChallenge};

export type ChallengeInboxChange =
  | {readonly type: 'told'; readonly player?: string; readonly news: ChallengeStreamNews}
  | {readonly type: 'playerGone'; readonly player?: string}
  | PlayerChallenge & {readonly type: 'asked'; readonly answer: Answer}
  | PlayerChallenge & {readonly type: 'accepted'}
  | PlayerChallenge & {readonly type: 'declined'; readonly reason?: DeclineReason}
  | PlayerChallenge & {readonly type: 'notAnswered'; readonly why: AnswerFailure};

const none: IncomingChallenge = {id: '', color: 'either', isRated: false};

const initial = (player?: string): ChallengeInbox => ({
  player, isHeardInAnotherTab: false, challenges: [], triesFailed: 0, asked: [], answered: [], opened: ''
});

const about = (held: ChallengeInbox, player?: string): ChallengeInbox =>
  held.player === player ? held : initial(player);

const nameOf = ({challenger}: IncomingChallenge, withoutOne: string): string => maybe(challenger).orElse(withoutOne);

const askedOf = ({asked}: ChallengeInbox, challengeId: string): Maybe<SentAnswer> =>
  maybe(asked.find(({id}) => id === challengeId));

const isAccepting = (inbox: ChallengeInbox, id: string): boolean =>
  askedOf(inbox, id).map(({answer}) => answer === 'accept').orElse(false);

const stopsAsking = (inbox: ChallengeInbox, challengeId: string): ChallengeInbox =>
  ({...inbox, asked: inbox.asked.filter(({id}) => id !== challengeId)});

const asks = (inbox: ChallengeInbox, asked: SentAnswer): ChallengeInbox =>
  ({...inbox, asked: [...stopsAsking(inbox, asked.id).asked, asked]});

const without = (inbox: ChallengeInbox, id: string): ChallengeInbox => ({
  ...stopsAsking(inbox, id),
  challenges: inbox.challenges.filter(challenge => challenge.id !== id),
  answered: [...inbox.answered, id]
});

// Lichess answers the request and says the game has started, in either order, and the game opens on the first of them
const opens = (inbox: ChallengeInbox, id: string): ChallengeInbox =>
  isAccepting(inbox, id) ? {...without(inbox, id), opened: id} : inbox;

const hears = reducers.from<ChallengeInbox, ChallengeStreamNews>({
  heardIn: (inbox, {tab}): ChallengeInbox => ({...initial(inbox.player), isHeardInAnotherTab: tab === 'another'}),
  challengesListed: (inbox, {challenges, arrived, started}): ChallengeInbox => {
    const heard = {
      ...inbox,
      triesFailed: 0,
      challenges: challenges.filter(({id}) => not(inbox.answered.includes(id))),
      arrived: maybe(arrived).orElse(challenges.find(({id}) => id === inbox.arrived?.id))
    };
    return maybe(started).map(id => opens(heard, id)).orElse(heard);
  },
  fellBehind: (inbox): ChallengeInbox => ({...inbox, triesFailed: inbox.triesFailed + 1}),
  signInEnded: (inbox): ChallengeInbox => initial(inbox.player)
});

const isNotAnswered = (
  inbox: ChallengeInbox, asked: SentAnswer, challenge: IncomingChallenge, why: AnswerFailure
): ChallengeInbox => {
  const {id} = challenge;
  const stands: Record<AnswerFailure, () => ChallengeInbox> = {
    busy: () => asks(inbox, {...asked, standing: 'busy'}),
    silent: () => asks(inbox, {...asked, standing: 'silent'}),
    gone: () => ({...without(inbox, id), outcome: {type: 'gone', challenge}}),
    signInEnded: () => stopsAsking(inbox, id),
    signedOut: () => stopsAsking(inbox, id)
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

const outcomeSaid = (outcome: AnswerOutcome): string => unions.caseOf(outcome, {
  declined: ({challenge, reason}): string => declinedSaid(challenge, reason),
  gone: ({challenge}): string => `${nameOf(challenge, 'Another player')}’s challenge is no longer there.`
});

const changed = reducers.from<ChallengeInbox, ChallengeInboxChange>({
  told: (inbox, {news}): ChallengeInbox => hears(inbox, news),
  playerGone: (): ChallengeInbox => initial(),
  asked: (inbox, {challenge: {id}, answer}): ChallengeInbox =>
    ({...asks(inbox, {id, answer, standing: 'asking'}), outcome: undefined}),
  accepted: (inbox, {challenge}): ChallengeInbox => opens(inbox, challenge.id),
  declined: (inbox, {challenge, reason}): ChallengeInbox =>
    ({...without(inbox, challenge.id), outcome: {type: 'declined', challenge, reason}}),
  notAnswered: (inbox, {challenge, why}): ChallengeInbox => askedOf(inbox, challenge.id)
    .map(asked => isNotAnswered(inbox, asked, challenge, why)).orElse(inbox)
});

const reduce = (held: ChallengeInbox, inboxChange: ChallengeInboxChange): ChallengeInbox =>
  inboxChange.type === 'told' || inboxChange.player === held.player
    ? changed(about(held, inboxChange.player), inboxChange)
    : held;

const sentBy = (challenge: IncomingChallenge): string => `${nameOf(challenge, 'Another player')} challenges you`;

const counted = (count: number): string => count === 1 ? '1 challenge waiting' : `${count} challenges waiting`;

// Lichess closes a stream now and then, and the first try after it mostly opens the next
const isBehind = ({triesFailed}: ChallengeInbox): boolean => triesFailed > 1;

const isAsking = (inbox: ChallengeInbox, id: string): boolean =>
  askedOf(inbox, id).map(({standing}) => standing === 'asking').orElse(false);

const waitsOnAccept = ({asked}: ChallengeInbox): boolean =>
  asked.some(({answer, standing}) => answer === 'accept' && standing === 'asking');

const standingSaid: Readonly<Record<Standing, string>> = {
  asking: '',
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer. Try again.'
};

const change = actions.creatorsOf<ChallengeInboxChange>();

export const challengeInbox = {
  none,
  initial,
  about,
  reduce,
  told: change('told'),
  playerGone: change('playerGone'),
  asked: change('asked'),
  accepted: change('accepted'),
  declined: change('declined'),
  notAnswered: change('notAnswered'),
  sentBy,
  counted,
  isBehind,
  isAsking,
  waitsOnAccept,
  outcomeSaid: ({outcome}: ChallengeInbox): string => maybe(outcome).map(outcomeSaid).orElse(''),
  saidOf: (inbox: ChallengeInbox, id: string): string =>
    askedOf(inbox, id).map(({standing}) => standingSaid[standing]).orElse('')
};
