import {Lookback, Measures, tradeTotals} from '@components/market/lookbacks';
import {NumbersShown} from '../../../readerSettings';
import {TableSnapshot} from './tableSnapshotContext';

type FixedSet = Exclude<NumbersShown, 'market'>;

type WrittenRow = readonly [trades: string, buys: string, sells: string, volume: string, vwap: string, change: string];

type WrittenSet = Readonly<Record<Lookback, WrittenRow>>;

const written: Readonly<Record<FixedSet, WrittenSet>> = {
  'set-1': {
    minute: ['12', '7', '5', '0.38', '$97,412.10', '+$2.40'],
    'five-minutes': ['58', '31', '27', '2.11', '$97,405.66', '+$9.15'],
    'fifteen-minutes': ['171', '88', '83', '6.90', '$97,391.25', '-$4.02'],
    hour: ['702', '371', '331', '31.45', '$97,356.80', '+$31.70'],
    session: ['4,118', '2,090', '2,028', '204.77', '$97,288.42', '-$137.55']
  },
  'set-2': {
    minute: ['3', '1', '2', '0.04', '$97,418.00', '+$0.00'],
    'five-minutes': ['64', '40', '24', '12.55', '$97,421.37', '+$12.08'],
    'fifteen-minutes': ['190', '101', '89', '118.00', '$97,402.90', '+$7.31'],
    hour: ['755', '402', '353', '1031.45', '$97,360.11', '+$1,036.20'],
    session: ['14,171', '7,143', '7,028', '12204.77', '$100,288.42', '-$1,137.90']
  },
  'set-3': {
    minute: ['27', '9', '18', '1.20', '$97,399.95', '-$5.10'],
    'five-minutes': ['71', '30', '41', '3.01', '$97,385.02', '-$11.44'],
    'fifteen-minutes': ['201', '97', '104', '9.44', '$97,380.70', '-$2.03'],
    hour: ['790', '380', '410', '44.12', '$97,351.00', '+$20.65'],
    session: ['4,206', '2,101', '2,105', '211.01', '$97,290.03', '-$130.18']
  }
};

const rowsOf = (set: WrittenSet): readonly Measures[] => tradeTotals.lookbacks.map(({lookback, name}) => {
  const [trades, buys, sells, volume, vwap, change] = set[lookback];
  return {
    lookback: {display: name, key: lookback},
    trades: {display: trades},
    buys: {display: buys},
    sells: {display: sells},
    volume: {display: volume},
    vwap: {display: vwap},
    change: {display: change}
  };
});

const after: Readonly<Record<NumbersShown, FixedSet>> = {
  market: 'set-1',
  'set-1': 'set-2',
  'set-2': 'set-3',
  'set-3': 'set-1'
};

const named: Readonly<Record<NumbersShown, string>> = {
  market: 'the market’s numbers',
  'set-1': 'set 1 of 3',
  'set-2': 'set 2 of 3',
  'set-3': 'set 3 of 3'
};

const shown = (numbers: NumbersShown, market: TableSnapshot): TableSnapshot =>
  numbers === 'market' ? market : {rows: rowsOf(written[numbers]), busy: false, refused: false};

export const numberSets = {after, named, shown};
