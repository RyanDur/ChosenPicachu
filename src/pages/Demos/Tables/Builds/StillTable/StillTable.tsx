import {FC} from 'react';
import {Measures} from '../../../Market';
import {HeaderCell} from './HeaderCell';
import {RowHeaderCell} from './RowHeaderCell';
import {NumberCell} from './NumberCell';
import './still-table.css';

type Props = {
  caption: string;
  rows: readonly Measures[];
  busy: boolean;
};

export const StillTable: FC<Props> = ({caption, rows, busy}) =>
  <section aria-label="the still table" className="still-table focus-ringed" tabIndex={0}>
    <table className="fancy-table" aria-busy={busy}>
      <caption className="off-screen">{caption}</caption>
      <thead>
        <tr className="row">
          <HeaderCell className="lookback">lookback</HeaderCell>
          <HeaderCell className="trades">trades</HeaderCell>
          <HeaderCell className="buys">buys</HeaderCell>
          <HeaderCell className="sells">sells</HeaderCell>
          <HeaderCell className="volume">volume</HeaderCell>
          <HeaderCell className="vwap">vwap</HeaderCell>
          <HeaderCell className="change">change</HeaderCell>
        </tr>
      </thead>
      <tbody className="body">
        {rows.map(row =>
          <tr key={row.lookback.key} className="row hover-approached">
            <RowHeaderCell>{row.lookback.display}</RowHeaderCell>
            <NumberCell>{row.trades.display}</NumberCell>
            <NumberCell>{row.buys.display}</NumberCell>
            <NumberCell>{row.sells.display}</NumberCell>
            <NumberCell>{row.volume.display}</NumberCell>
            <NumberCell>{row.vwap.display}</NumberCell>
            <NumberCell>{row.change.display}</NumberCell>
          </tr>)}
      </tbody>
    </table>
  </section>;
