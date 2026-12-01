import {Lookback, Measures} from '../../../Market';

type Shown = readonly [trades: string, buys: string, sells: string, volume: string, vwap: string, change: string];

const row = (key: Lookback, name: string, [trades, buys, sells, volume, vwap, change]: Shown): Measures => ({
  lookback: {display: name, key},
  trades: {display: trades},
  buys: {display: buys},
  sells: {display: sells},
  volume: {display: volume},
  vwap: {display: vwap},
  change: {display: change}
});

export const madeUpRows: readonly Measures[] = [
  row('minute', 'this minute', ['12', '7', '5', '0.38', '$97,412.10', '+$2.40']),
  row('five-minutes', 'last 5 minutes', ['58', '31', '27', '2.11', '$97,405.66', '+$9.15']),
  row('fifteen-minutes', 'last 15 minutes', ['171', '88', '83', '6.90', '$97,391.25', '-$4.02']),
  row('hour', 'this hour', ['702', '371', '331', '31.45', '$97,356.80', '+$31.70']),
  row('session', 'session', ['4118', '2090', '2028', '204.77', '$97,288.42', '-$137.55'])
];
