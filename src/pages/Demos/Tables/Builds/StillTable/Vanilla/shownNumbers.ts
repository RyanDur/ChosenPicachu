import {Measures} from '../../../../Market';
import {NumbersShown} from '../../../../ReaderSettings';
import {numberSets} from '../numberSets';
import {marketSnapshot} from '../snapshot';
import {Snapshot} from '../table-snapshot';

export type ShownNumbers = {readonly market: Snapshot; readonly numbers: NumbersShown};

export type ShownNumbersAction =
  | {readonly type: 'marketAnswered'; readonly rows: readonly Measures[]}
  | {readonly type: 'marketRefused'}
  | {readonly type: 'noMarketToAsk'}
  | {readonly type: 'readerChose'; readonly numbers: NumbersShown};

const waitingRows = marketSnapshot.waitingRows;

const initial: ShownNumbers = {market: {rows: waitingRows, busy: true, refused: false}, numbers: 'market'};

const reduce = (shown: ShownNumbers, action: ShownNumbersAction): ShownNumbers => {
  switch (action.type) {
    case 'marketAnswered':
      return {...shown, market: {rows: action.rows, busy: false, refused: false}};
    case 'marketRefused':
      return {...shown, market: {rows: waitingRows, busy: false, refused: true}};
    case 'noMarketToAsk':
      return {...shown, market: {rows: waitingRows, busy: false, refused: false}};
    case 'readerChose':
      return {...shown, numbers: action.numbers};
  }
};

const snapshotOf = ({market, numbers}: ShownNumbers): Snapshot => numberSets.shown(numbers, market);

export const shownNumbers = {
  slice: {initial, reduce},
  snapshotOf,
  marketAnswered: (rows: readonly Measures[]): ShownNumbersAction => ({type: 'marketAnswered', rows}),
  marketRefused: (): ShownNumbersAction => ({type: 'marketRefused'}),
  noMarketToAsk: (): ShownNumbersAction => ({type: 'noMarketToAsk'}),
  readerChose: (numbers: NumbersShown): ShownNumbersAction => ({type: 'readerChose', numbers})
};
