import {Maybe, maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {Measures} from '@components/market/lookbacks';
import {NumbersShown} from '../../../../readerSettings';
import {pressedNumber, PressedNumber} from '../../../pressedNumber';
import {numberSets} from '../numberSets';
import {marketSnapshot} from '../snapshot';
import {TableSnapshot} from '../tableSnapshotContext';

export type ShownNumbers = {
  readonly market: TableSnapshot;
  readonly numbers: NumbersShown;
  readonly pressed?: PressedNumber;
};

export type ShownNumbersAction =
  | {readonly type: 'marketAnswered'; readonly rows: readonly Measures[]}
  | {readonly type: 'marketRefused'}
  | {readonly type: 'marketUnasked'}
  | {readonly type: 'readerChose'; readonly numbers: NumbersShown}
  | {readonly type: 'numberPressed'; readonly pressed?: PressedNumber};

const waitingRows = marketSnapshot.waitingRows;

const initial: ShownNumbers = {market: {rows: waitingRows, busy: true, refused: false}, numbers: 'market'};

const reduce = reducers.from<ShownNumbers, ShownNumbersAction>({
  marketAnswered: (shown, {rows}): ShownNumbers => ({...shown, market: {rows, busy: false, refused: false}}),
  marketRefused: (shown): ShownNumbers => ({...shown, market: {rows: waitingRows, busy: false, refused: true}}),
  marketUnasked: (shown): ShownNumbers => ({...shown, market: {rows: waitingRows, busy: false, refused: false}}),
  readerChose: (shown, {numbers}): ShownNumbers => ({...shown, numbers}),
  numberPressed: (shown, {pressed}): ShownNumbers => ({...shown, pressed})
});

const snapshotOf = ({market, numbers}: ShownNumbers): TableSnapshot => numberSets.shown(numbers, market);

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
  marketUnasked: action('marketUnasked'),
  readerChose: action('readerChose'),
  numberPressed: action('numberPressed')
};
