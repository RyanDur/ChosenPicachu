import {Measures} from '../../../../Market';
import {NumbersShown} from '../../../../ReaderSettings';
import {numberSets} from '../numberSets';
import {marketSnapshot} from '../snapshot';
import {Snapshot} from '../table-snapshot';

export type ShownNumbers = {readonly market: Snapshot; readonly numbers: NumbersShown};

export type ShownNumbersAction =
  | {readonly type: 'marketAnswered'; readonly rows: readonly Measures[]}
  | {readonly type: 'readerChose'; readonly numbers: NumbersShown};

const initial: ShownNumbers = {market: {rows: marketSnapshot.waitingRows, busy: true, refused: false}, numbers: 'market'};

const reduce = (shown: ShownNumbers, action: ShownNumbersAction): ShownNumbers => {
  switch (action.type) {
    case 'marketAnswered':
      return {...shown, market: {rows: action.rows, busy: false, refused: false}};
    case 'readerChose':
      return {...shown, numbers: action.numbers};
  }
};

const rowsOf = ({market, numbers}: ShownNumbers): readonly Measures[] => numberSets.shown(numbers, market).rows;

export const shownNumbers = {
  slice: {initial, reduce},
  rowsOf,
  marketAnswered: (rows: readonly Measures[]): ShownNumbersAction => ({type: 'marketAnswered', rows}),
  readerChose: (numbers: NumbersShown): ShownNumbersAction => ({type: 'readerChose', numbers})
};
