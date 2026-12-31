import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import type {DeclineReason, IncomingChallenge, AnswerFailure, ChallengeStreamNews} from '@components/lichess/challenges';

export type Standing = 'asking' | 'busy' | 'silent';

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
  readonly outcome: Maybe<AnswerOutcome>;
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
  player, isHeardInAnotherTab: false, challenges: [], triesFailed: 0, asked: [], answered: [], opened: '',
  outcome: nothing()
});

const about = (held: ChallengeInbox, player?: string): ChallengeInbox =>
  held.player === player ? held : initial(player);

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
    gone: () => ({...without(inbox, id), outcome: some<AnswerOutcome>({type: 'gone', challenge})}),
    signInEnded: () => stopsAsking(inbox, id),
    signedOut: () => stopsAsking(inbox, id)
  };
  return stands[why]();
};

const changed = reducers.from<ChallengeInbox, ChallengeInboxChange>({
  told: (inbox, {news}): ChallengeInbox => hears(inbox, news),
  playerGone: (): ChallengeInbox => initial(),
  asked: (inbox, {challenge: {id}, answer}): ChallengeInbox =>
    ({...asks(inbox, {id, answer, standing: 'asking'}), outcome: nothing()}),
  accepted: (inbox, {challenge}): ChallengeInbox => opens(inbox, challenge.id),
  declined: (inbox, {challenge, reason}): ChallengeInbox =>
    ({...without(inbox, challenge.id), outcome: some<AnswerOutcome>({type: 'declined', challenge, reason})}),
  notAnswered: (inbox, {challenge, why}): ChallengeInbox => askedOf(inbox, challenge.id)
    .map(asked => isNotAnswered(inbox, asked, challenge, why)).orElse(inbox)
});

const reduce = (held: ChallengeInbox, inboxChange: ChallengeInboxChange): ChallengeInbox =>
  inboxChange.type === 'told' || inboxChange.player === held.player
    ? changed(about(held, inboxChange.player), inboxChange)
    : held;

// Lichess closes a stream now and then, and the first try after it mostly opens the next
const isBehind = ({triesFailed}: ChallengeInbox): boolean => triesFailed > 1;

const standingOf = (inbox: ChallengeInbox, id: string): Maybe<Standing> =>
  askedOf(inbox, id).map(({standing}) => standing);

const isAsking = (inbox: ChallengeInbox, id: string): boolean =>
  standingOf(inbox, id).map(standing => standing === 'asking').orElse(false);

const waitsOnAccept = ({asked}: ChallengeInbox): boolean =>
  asked.some(({answer, standing}) => answer === 'accept' && standing === 'asking');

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
  isBehind,
  isAsking,
  waitsOnAccept,
  standingOf
};
