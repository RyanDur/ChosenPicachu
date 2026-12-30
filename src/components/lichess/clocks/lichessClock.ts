import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {unions} from '@components/unions';
import {jsonText} from '@transport';
import {Clock, clocks} from '@components/chess/clock';

const finished = {
  clock: schema.object({required: {initial: schema.number, increment: schema.number}}), daysPerTurn: schema.number
};

type FinishedGameClock = {
  readonly clock?: {readonly initial: number; readonly increment: number};
  readonly daysPerTurn?: number;
};

const proposed = schema.object({optional: {
  limit: schema.number, increment: schema.number, daysPerTurn: schema.number
}});

type ProposedClock = {readonly limit?: number; readonly increment?: number; readonly daysPerTurn?: number};

const wholeGame = schema.object({
  required: {clock: schema.object({required: {initial: schema.number, increment: schema.number}})}
});

const eachMove = schema.object({required: {daysPerTurn: schema.number}});

const fields = (clock?: Clock): Record<string, string> => maybe(clock).map(chosen => unions.caseOf(chosen, {
  wholeGame: (whole): Record<string, string> => ({
    'clock.limit': String(clocks.startingSeconds(whole)), 'clock.increment': String(whole.secondsAdded)
  }),
  eachMove: ({days}): Record<string, string> => ({days: String(days)})
})).orElse({});

const daysEachMove = (days: number): Maybe<Clock> =>
  days > 0 ? some<Clock>({type: 'eachMove', days}) : nothing();

const firstIn = (line: string): Maybe<Clock> => jsonText.readBy(wholeGame)(line)
  .map(({clock: {initial, increment}}) => clocks.ofSeconds(initial / 1000, increment / 1000))
  .or(() => jsonText.readBy(eachMove)(line).mBind(({daysPerTurn}) => daysEachMove(daysPerTurn)));

// Lichess writes a finished game's clock in seconds, and an open game's in milliseconds
const ofAFinishedGame = ({clock, daysPerTurn}: FinishedGameClock): Maybe<Clock> => maybe(clock)
  .map(({initial, increment}) => clocks.ofSeconds(initial, increment))
  .or(() => maybe(daysPerTurn).mBind(daysEachMove));

const ofAChallenge = (
  {limit, increment, daysPerTurn}: ProposedClock
): Maybe<Clock> => maybe(limit).and(maybe(increment))
  .map(([seconds, secondsAdded]) => clocks.ofSeconds(seconds, secondsAdded))
  .or(() => maybe(daysPerTurn).mBind(daysEachMove));

export const lichessClock = {finished, proposed, fields, firstIn, ofAFinishedGame, ofAChallenge};
