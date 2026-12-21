import {asyncFailure, Maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http} from '@transport';
import {keptJson} from '../keptJson';
import {bearing} from './bearing';
import {patience} from './patience';
import {Requests} from './requests';
import {WhyNotKnown, whyNotKnown} from './whyNotKnown';

export type Said = {readonly name: string; readonly text: string};

export type ChatLine = {readonly by: 'player' | 'opponent'; readonly text: string};

type Asked = {
  readonly lichessRequests: Requests;
  readonly lichess: string;
  readonly token: string;
  readonly id: string;
  readonly leaving: AbortSignal;
};

export type Names = {readonly player: string; readonly opponent: string};

const saidBefore = schema.array(
  schema.object({required: {user: schema.string, text: schema.string}}).andThen(({user: name, text}) => ({name, text}))
);

const saidNow = schema.object({
  required: {
    type: schema.literal('chatLine'), room: schema.literal('player'), username: schema.string, text: schema.string
  }
});

const read = ({lichessRequests, lichess, token, id, leaving}: Asked): Result.Async<readonly Said[], WhyNotKnown> =>
  lichessRequests.ask(() => http.get<unknown>(`${lichess}/api/board/game/${id}/chat`, {
    ...bearing(token), signal: patience.runsOutOnLeaving(patience.whenStaying, leaving)
  }).mBind(decoded.by(saidBefore))).or(error => asyncFailure(whyNotKnown.from(error)));

const saidIn = (line: string): Maybe<Said> =>
  keptJson.readBy(saidNow)(line).map(({username: name, text}) => ({name, text}));

// Lichess names a player by a lower-case id in the lines from before, and as they write it in the ones that arrive
const isSameName = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();

const isSame = (one: Said, other: Said): boolean => isSameName(one.name, other.name) && one.text === other.text;

// Lichess writes lines of its own in the same chat, under a name that is neither player's
const between = ({player, opponent}: Names, said: readonly Said[]): readonly ChatLine[] =>
  said.flatMap(({name, text}): readonly ChatLine[] => {
    if (isSameName(name, player)) return [{by: 'player', text}];
    return isSameName(name, opponent) ? [{by: 'opponent', text}] : [];
  });

const isSaidBy = ({player, opponent}: Names, {name}: Said): boolean =>
  [player, opponent].some(either => isSameName(either, name));

const saidBy = (names: Names, lines: readonly ChatLine[]): readonly Said[] =>
  lines.map(({by, text}): Said => ({name: names[by], text}));

export const gameChat = {read, saidIn, isSame, between, isSaidBy, saidBy};
