import {http, HttpResponse} from 'msw';
import {server} from '@__test_support/server';
import {heldAnswers} from './heldAnswers';
import {lichessStreams} from './lichessStreams';

type Line = Record<string, unknown>;

type ChallengeFields = {
  readonly id?: string;
  readonly from?: string;
  readonly to?: string;
  readonly theirSide?: 'white' | 'black';
  readonly timeControl?: Line;
  readonly speed?: string;
  readonly variant?: string;
  readonly isRated?: boolean;
  readonly isDrawn?: boolean;
};

const tenAndFive = {type: 'clock', limit: 600, increment: 5, show: '10+5'};

const account = (name: string): Line => ({id: name.toLowerCase(), name, rating: 1500});

const usualChallenge = {
  id: 'Xe0KZgVJ', from: 'marco_egret', to: 'Ryan_D', theirSide: 'white', timeControl: tenAndFive,
  speed: 'rapid', variant: 'standard', isRated: false, isDrawn: false
} satisfies ChallengeFields;

// the fields lila's JsonView.scala writes for a challenge; `finalColor` is the challenger's
const written = (sent: ChallengeFields): Line => {
  const {id, from, to, theirSide, timeControl, speed, variant, isRated, isDrawn} = {...usualChallenge, ...sent};
  return {
    id, status: 'created', challenger: account(from), destUser: account(to), rated: isRated, speed,
    variant: {key: variant, name: variant}, timeControl, color: isDrawn ? 'random' : theirSide, finalColor: theirSide
  };
};

// lila's EventStream.scala adds `compat` to a challenge that comes now, and not to one that was waiting already
const waiting = (sent: ChallengeFields = {}): Line => ({type: 'challenge', challenge: written(sent)});

const anonymous = (): Line =>
  ({type: 'challenge', challenge: {...written({}), challenger: null}});

const arriving = (sent: ChallengeFields = {}): Line => ({...waiting(sent), compat: {bot: false, board: true}});

const canceled = (sent: ChallengeFields = {}): Line => ({type: 'challengeCanceled', challenge: written(sent)});

const declined = (sent: ChallengeFields = {}): Line => ({type: 'challengeDeclined', challenge: written(sent)});

const gameStarts = (id: string): Line => ({type: 'gameStart', game: {id, gameId: id, color: 'black'}});

const streamsAt = (lichess: string) => lichessStreams.openedAt(`${lichess}/api/stream/event`);

const refuses = (lichess: string, token: string): void =>
  server.use(http.get(`${lichess}/api/stream/event`, ({request}) =>
    request.headers.get('authorization') === `Bearer ${token}`
      ? HttpResponse.json({error: 'no such token'}, {status: 401})
      : undefined));

const acceptsAt = (lichess: string) => heldAnswers.at(`${lichess}/api/challenge/:id/accept`, 'id');

const declinesAt = (lichess: string) => heldAnswers.at(`${lichess}/api/challenge/:id/decline`, 'id');

export const sentChallenges = {
  waiting, anonymous, arriving, canceled, declined, gameStarts, streamsAt, refuses,
  acceptsAt, declinesAt
};
