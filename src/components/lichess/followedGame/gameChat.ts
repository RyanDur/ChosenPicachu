import {asyncFailure, Maybe, Result} from '@ryandur/sand';
import * as schema from 'schemawax';
import {decoded, http, jsonText} from '@transport';
import {bearing} from '../bearing';
import {patience, Requests} from '../requestQueue';
import {ReadFailure, readFailure} from '../readFailure';

export type NamedLine = {readonly name: string; readonly text: string};

// Lichess sends the earlier lines after a live one, so a line learned later can stand above one learned before it
export type LearnedLine = NamedLine & {readonly orderLearned: number};

export type ChatLine = {readonly by: 'player' | 'opponent'; readonly text: string; readonly orderLearned: number};

type ChatRequest = {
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

const read = (
  {lichessRequests, lichess, token, id, leaving}: ChatRequest
): Result.Async<readonly NamedLine[], ReadFailure> =>
  lichessRequests.askGivingWay(cutInto => http.get<unknown>(`${lichess}/api/board/game/${id}/chat`, {
    ...bearing(token),
    signal: patience.runsOutOnLeaving(patience.whenStaying, AbortSignal.any([leaving, cutInto]))
  }).mBind(decoded.by(saidBefore))).or(error => asyncFailure(readFailure.from(error)));

const saidIn = (line: string): Maybe<NamedLine> =>
  jsonText.readBy(saidNow)(line).map(({username: name, text}) => ({name, text}));

// Lichess names a player by a lower-case id in the lines from before, and as they write it in the ones that arrive
const isSameName = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();

const isSame = (one: NamedLine, other: NamedLine): boolean =>
  isSameName(one.name, other.name) && one.text === other.text;

// Lichess writes lines of its own in the same chat, under a name that is neither player's
const between = ({player, opponent}: Names, lines: readonly LearnedLine[]): readonly ChatLine[] =>
  lines.flatMap(({name, text, orderLearned}): readonly ChatLine[] => {
    if (isSameName(name, player)) return [{by: 'player', text, orderLearned}];
    return isSameName(name, opponent) ? [{by: 'opponent', text, orderLearned}] : [];
  });

const isSaidBy = ({player, opponent}: Names, {name}: NamedLine): boolean =>
  [player, opponent].some(either => isSameName(either, name));

const saidBy = (names: Names, lines: readonly ChatLine[]): readonly LearnedLine[] =>
  lines.map(({by, text, orderLearned}): LearnedLine => ({name: names[by], text, orderLearned}));

export const gameChat = {read, saidIn, isSame, between, isSaidBy, saidBy};
