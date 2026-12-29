import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import * as schema from 'schemawax';
import {numberParam} from '@navigation/searchParams';
import {unions} from '@components/unions';
import {Clock, ClockUnit} from '@components/chess/clock';
import {clockLimits} from '@components/lichess/clocks';

export type ClockKind = 'none' | 'whole' | 'move';

export type ClockChoices = {
  'games-clock': ClockKind;
  'games-time': number;
  'games-unit': ClockUnit;
  'games-added': number;
  'games-days': number;
};

const params = {
  'games-clock': schema.literalUnion('none', 'whole', 'move'),
  'games-time': numberParam,
  'games-unit': schema.literalUnion('seconds', 'minutes', 'hours'),
  'games-added': numberParam,
  'games-days': numberParam
};

const kindAtFirst: ClockKind = 'whole';

const atFirst: ClockChoices = {
  'games-clock': kindAtFirst, 'games-time': 15, 'games-unit': 'minutes', 'games-added': 0, 'games-days': 2
};

const taken = (choices: ClockChoices): ClockChoices => ({
  ...choices,
  'games-time': clockLimits.amountTaken(choices['games-unit'], choices['games-time']),
  'games-added': clockLimits.secondsAddedTaken(choices['games-added']),
  'games-days': clockLimits.daysTaken(choices['games-days'])
});

const from = (choices: ClockChoices): Maybe<Clock> => {
  const {
    'games-clock': kind, 'games-time': amount, 'games-unit': unit, 'games-added': secondsAdded, 'games-days': days
  } = taken(choices);
  const clockOf: Readonly<Record<ClockKind, Maybe<Clock>>> = {
    none: nothing(),
    whole: some<Clock>({type: 'wholeGame', amount, unit, secondsAdded}),
    move: some<Clock>({type: 'eachMove', days})
  };
  return clockOf[kind];
};

const choicesOf = (clock?: Clock): ClockChoices => maybe(clock).map(chosen => unions.caseOf(chosen, {
  wholeGame: ({amount, unit, secondsAdded}): ClockChoices =>
    ({...atFirst, 'games-clock': 'whole', 'games-time': amount, 'games-unit': unit, 'games-added': secondsAdded}),
  eachMove: ({days}): ClockChoices => ({...atFirst, 'games-clock': 'move', 'games-days': days})
})).orElse({...atFirst, 'games-clock': 'none'});

const written = (choices: ClockChoices): Partial<ClockChoices> => {
  const first = new Map<string, unknown>(Object.entries(atFirst));
  return Object.fromEntries(Object.entries(choices).filter(([name, chosen]) => first.get(name) !== chosen));
};

export const clockInTheAddress = {
  params,
  names: Object.keys(params),
  atFirst,
  taken,
  from,
  written,
  writtenFor: (clock?: Clock): Partial<ClockChoices> => written(choicesOf(clock))
};
