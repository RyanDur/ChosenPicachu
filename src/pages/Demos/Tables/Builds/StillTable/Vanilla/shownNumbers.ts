import {Maybe, maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {Measures} from '../../../../Market';
import {NumbersShown} from '../../../../ReaderSettings';
import {pressedNumber, PressedNumber} from '../../../pressedNumber';
import {numberSets} from '../numberSets';
import {marketSnapshot} from '../snapshot';
import {Snapshot} from '../table-snapshot';

export type ShownNumbers = {
  readonly market: Snapshot;
  readonly numbers: NumbersShown;
  readonly pressed?: PressedNumber;
};

export type ShownNumbersAction =
  | {readonly type: 'marketAnswered'; readonly rows: readonly Measures[]}
  | {readonly type: 'marketRefused'}
  | {readonly type: 'noMarketToAsk'}
  | {readonly type: 'readerChose'; readonly numbers: NumbersShown}
  | {readonly type: 'numberPressed'; readonly pressed?: PressedNumber};

const waitingRows = marketSnapshot.waitingRows;

const initial: ShownNumbers = {market: {rows: waitingRows, busy: true, refused: false}, numbers: 'market'};

const reduce = reducers.from<ShownNumbers, ShownNumbersAction>({
  marketAnswered: (shown, {rows}): ShownNumbers => ({...shown, market: {rows, busy: false, refused: false}}),
  marketRefused: (shown): ShownNumbers => ({...shown, market: {rows: waitingRows, busy: false, refused: true}}),
  noMarketToAsk: (shown): ShownNumbers => ({...shown, market: {rows: waitingRows, busy: false, refused: false}}),
  readerChose: (shown, {numbers}): ShownNumbers => ({...shown, numbers}),
  numberPressed: (shown, {pressed}): ShownNumbers => ({...shown, pressed})
});

const snapshotOf = ({market, numbers}: ShownNumbers): Snapshot => numberSets.shown(numbers, market);

const pressedIn = ({pressed}: ShownNumbers): Maybe<PressedNumber> => maybe(pressed);

const saidOf = (shown: ShownNumbers): Maybe<string> =>
  pressedIn(shown).mBind(number => pressedNumber.saidOf(number, snapshotOf(shown).rows));

const action = actions.creatorsOf<ShownNumbersAction>();

export const shownNumbers = {
  slice: {initial, reduce},
  snapshotOf,
  pressedIn,
  saidOf,
  marketAnswered: action('marketAnswered'),
  marketRefused: action('marketRefused'),
  noMarketToAsk: action('noMarketToAsk'),
  readerChose: action('readerChose'),
  numberPressed: action('numberPressed')
};
