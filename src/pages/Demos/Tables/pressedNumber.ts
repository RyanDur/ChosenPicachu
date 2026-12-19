import * as schema from 'schemawax';
import {Maybe, maybe, not, some} from '@ryandur/sand';
import {cells, Lookback, Measures, NumberName, tradeTotals} from '../Market';

export type PressedNumber = {readonly lookback: Lookback; readonly measure: NumberName};

const name = 'demos-pressed';

const lookbacks: readonly Lookback[] = tradeTotals.lookbacks.map(({lookback}) => lookback);

const numberIn = (written: string): Maybe<PressedNumber> => {
  const [row, column, ...beyond] = written.split(',');
  return maybe(lookbacks.find(lookback => lookback === row)).mBind(lookback =>
    maybe(cells.numberNames.find(measure => measure === column && not(beyond.length))).map(measure =>
      ({lookback, measure})));
};

const readFrom = (search: string): Maybe<PressedNumber> =>
  maybe(new URLSearchParams(search).get(name)).mBind(numberIn);

const refused = (written: string): never => {
  throw new schema.DecoderError(`The address names a lookback and a measure, not ${written}`);
};

const decoder: schema.Decoder<string> = schema.string.andThen(written =>
  numberIn(written).either(() => written, () => refused(written)));

const writtenFrom = ({lookback, measure}: PressedNumber): string => `${lookback},${measure}`;

const placeOf = ({lookback, measure}: PressedNumber): {row: number; column: number} =>
  ({row: lookbacks.indexOf(lookback), column: cells.numberNames.indexOf(measure) + 1});

const first: PressedNumber = {lookback: lookbacks[0], measure: cells.numberNames[0]};

const alike = (one: Maybe<PressedNumber>, other: Maybe<PressedNumber>): boolean =>
  one.map(writtenFrom).orElse('') === other.map(writtenFrom).orElse('');

const isPressed = (pressed: Maybe<PressedNumber>, number: PressedNumber): boolean => alike(pressed, some(number));

const isTabStop = (pressed: Maybe<PressedNumber>, number: PressedNumber): boolean =>
  writtenFrom(pressed.orElse(first)) === writtenFrom(number);

const every: readonly PressedNumber[] =
  lookbacks.flatMap(lookback => cells.numberNames.map(measure => ({lookback, measure})));

const beside = <Name>(names: readonly Name[], from: Name, toward: 1 | -1): Name =>
  maybe(names[names.indexOf(from) + toward]).orElse(from);

type Step = (from: PressedNumber) => PressedNumber;

const steps: Readonly<Partial<Record<string, Step>>> = {
  ArrowLeft: ({lookback, measure}) => ({lookback, measure: beside(cells.numberNames, measure, -1)}),
  ArrowRight: ({lookback, measure}) => ({lookback, measure: beside(cells.numberNames, measure, 1)}),
  ArrowUp: ({lookback, measure}) => ({lookback: beside(lookbacks, lookback, -1), measure}),
  ArrowDown: ({lookback, measure}) => ({lookback: beside(lookbacks, lookback, 1), measure})
};

const stepped = (from: PressedNumber, key: string): Maybe<PressedNumber> => maybe(steps[key]).map(step => step(from));

const pressesItsOwn: readonly string[] = ['Enter', ' '];

const keyed = (key: string, focused: PressedNumber, pressed: Maybe<PressedNumber>): Maybe<PressedNumber> =>
  pressesItsOwn.includes(key) ? some(focused) : stepped(pressed.orElse(focused), key);

const saidOf = ({lookback, measure}: PressedNumber, rows: readonly Measures[]): Maybe<string> =>
  maybe(rows.find(row => row.lookback.key === lookback))
    .mBind(row => maybe(cells.hasArrived(row[measure]) ? row : undefined))
    .map(row => `${row.lookback.display}, ${measure}, ${row[measure].display}`);

export const pressedNumber = {
  name, decoder, every, numberIn, readFrom, writtenFrom, placeOf, alike, isPressed, isTabStop, keyed,
  saidOf
};
