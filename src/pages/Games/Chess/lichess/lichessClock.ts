import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {unions} from '@components/unions';
import {Clock, clocks} from '../clock';
import {keptJson} from '../keptJson';

const wholeGame = schema.object({
  required: {clock: schema.object({required: {initial: schema.number, increment: schema.number}})}
});

const eachMove = schema.object({required: {daysPerTurn: schema.number}});

const fields = (clock?: Clock): Record<string, string> => maybe(clock).map(chosen => unions.caseOf(chosen, 'type', {
  wholeGame: (whole): Record<string, string> => ({
    'clock.limit': String(clocks.startingSeconds(whole)), 'clock.increment': String(whole.secondsAdded)
  }),
  eachMove: ({days}): Record<string, string> => ({days: String(days)})
})).orElse({});

const firstIn = (line: string): Maybe<Clock> => keptJson.readBy(wholeGame)(line)
  .map(({clock: {initial, increment}}) => clocks.ofSeconds(initial / 1000, increment / 1000))
  .or(() => keptJson.readBy(eachMove)(line).mBind(({daysPerTurn}) =>
    daysPerTurn > 0 ? some<Clock>({type: 'eachMove', days: daysPerTurn}) : nothing()));

export const lichessClock = {fields, firstIn};
