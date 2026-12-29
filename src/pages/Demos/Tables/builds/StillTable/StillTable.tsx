import {FC} from 'react';
import {useNumberCells} from './useNumberCells';
import {useTableSnapshot} from './useTableSnapshot';
import '../still-table.css';

export const StillTable: FC = () => {
  const {rows, busy} = useTableSnapshot();
  const {cellFor} = useNumberCells();
  return <section aria-label="the still table" className="still-table focus-ringed" tabIndex={0}>
    <table className="fancy-table" aria-busy={busy}>
      <caption className="off-screen">Totals by lookback</caption>
      <thead>
        <tr className="row">
          <th scope="col" className="lookback header-cell cell ruled-heading">lookback</th>
          <th scope="col" className="trades numbers-lined-up header-cell cell ruled-heading">trades</th>
          <th scope="col" className="buys numbers-lined-up header-cell cell ruled-heading">buys</th>
          <th scope="col" className="sells numbers-lined-up header-cell cell ruled-heading">sells</th>
          <th scope="col" className="volume numbers-lined-up header-cell cell ruled-heading">volume</th>
          <th scope="col" className="vwap numbers-lined-up header-cell cell ruled-heading">vwap</th>
          <th scope="col" className="change numbers-lined-up header-cell cell ruled-heading">change</th>
        </tr>
      </thead>
      <tbody className="body">
        {rows.map(row =>
          <tr key={row.lookback.key} className="row hover-approached">
            <th scope="row" className="row-header cell ruled-cell">{row.lookback.display}</th>
            <td {...cellFor(row, 'trades')}>{row.trades.display}</td>
            <td {...cellFor(row, 'buys')}>{row.buys.display}</td>
            <td {...cellFor(row, 'sells')}>{row.sells.display}</td>
            <td {...cellFor(row, 'volume')}>{row.volume.display}</td>
            <td {...cellFor(row, 'vwap')}>{row.vwap.display}</td>
            <td {...cellFor(row, 'change')}>{row.change.display}</td>
          </tr>)}
      </tbody>
    </table>
  </section>;
};
