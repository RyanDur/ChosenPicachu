import {FC} from 'react';
import {DirectionWord} from '../../DirectionWord';
import {headerCellLook, numberCellLook, rowHeaderLook, useTableSnapshot} from '../StillTable';
import '../still-table.css';
import '../../ticking.css';

export const LiveTable: FC = () => {
  const {rows, busy} = useTableSnapshot();
  return <section aria-label="the live table" className="still-table ticking focus-ringed" tabIndex={0}>
    <table className="fancy-table" aria-busy={busy}>
      <caption className="off-screen">Totals by lookback</caption>
      <thead>
        <tr className="row">
          <th scope="col" className={`lookback ${headerCellLook}`}>lookback</th>
          <th scope="col" className={`trades numbers-lined-up ${headerCellLook}`}>trades</th>
          <th scope="col" className={`buys numbers-lined-up ${headerCellLook}`}>buys</th>
          <th scope="col" className={`sells numbers-lined-up ${headerCellLook}`}>sells</th>
          <th scope="col" className={`volume numbers-lined-up ${headerCellLook}`}>volume</th>
          <th scope="col" className={`vwap numbers-lined-up ${headerCellLook}`}>vwap</th>
          <th scope="col" className={`change numbers-lined-up ${headerCellLook}`}>change</th>
        </tr>
      </thead>
      <tbody className="body">
        {rows.map(row =>
          <tr key={row.lookback.key} className="row hover-approached">
            <th scope="row" className={rowHeaderLook}>{row.lookback.display}</th>
            <td className={numberCellLook} data-ticked={row.trades.ticked}>
              {row.trades.display}<DirectionWord>{row.trades.ticked}</DirectionWord>
            </td>
            <td className={numberCellLook} data-ticked={row.buys.ticked}>
              {row.buys.display}<DirectionWord>{row.buys.ticked}</DirectionWord>
            </td>
            <td className={numberCellLook} data-ticked={row.sells.ticked}>
              {row.sells.display}<DirectionWord>{row.sells.ticked}</DirectionWord>
            </td>
            <td className={numberCellLook} data-ticked={row.volume.ticked}>
              {row.volume.display}<DirectionWord>{row.volume.ticked}</DirectionWord>
            </td>
            <td className={numberCellLook} data-ticked={row.vwap.ticked}>
              {row.vwap.display}<DirectionWord>{row.vwap.ticked}</DirectionWord>
            </td>
            <td className={numberCellLook} data-ticked={row.change.ticked}>
              {row.change.display}<DirectionWord>{row.change.ticked}</DirectionWord>
            </td>
          </tr>)}
      </tbody>
    </table>
  </section>;
};
