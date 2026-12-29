import {FC} from 'react';
import {DirectionWord} from '../../DirectionWord';
import {useTableSnapshot} from '../StillTable';
import '../still-table.css';
import '../../ticking.css';

export const LiveTable: FC = () => {
  const {rows, busy} = useTableSnapshot();
  return <section aria-label="the live table" className="still-table ticking focus-ringed" tabIndex={0}>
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
            <td className="numbers-lined-up cell ruled-cell" data-ticked={row.trades.ticked}>
              {row.trades.display}<DirectionWord>{row.trades.ticked}</DirectionWord>
            </td>
            <td className="numbers-lined-up cell ruled-cell" data-ticked={row.buys.ticked}>
              {row.buys.display}<DirectionWord>{row.buys.ticked}</DirectionWord>
            </td>
            <td className="numbers-lined-up cell ruled-cell" data-ticked={row.sells.ticked}>
              {row.sells.display}<DirectionWord>{row.sells.ticked}</DirectionWord>
            </td>
            <td className="numbers-lined-up cell ruled-cell" data-ticked={row.volume.ticked}>
              {row.volume.display}<DirectionWord>{row.volume.ticked}</DirectionWord>
            </td>
            <td className="numbers-lined-up cell ruled-cell" data-ticked={row.vwap.ticked}>
              {row.vwap.display}<DirectionWord>{row.vwap.ticked}</DirectionWord>
            </td>
            <td className="numbers-lined-up cell ruled-cell" data-ticked={row.change.ticked}>
              {row.change.display}<DirectionWord>{row.change.ticked}</DirectionWord>
            </td>
          </tr>)}
      </tbody>
    </table>
  </section>;
};
