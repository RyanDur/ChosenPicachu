import {FC} from 'react';
import {headerCellLook} from './headerCellLook';
import {rowHeaderLook} from './rowHeaderLook';
import {numberCellLook} from './numberCellLook';
import {useStillSnapshot} from './useStillSnapshot';
import '../still-table.css';

export const StillTable: FC = () => {
  const {rows, busy} = useStillSnapshot();
  return <section aria-label="the still table" className="still-table focus-ringed" tabIndex={0}>
    <table className="fancy-table" aria-busy={busy}>
      <caption className="off-screen">Totals by lookback</caption>
      <thead>
        <tr className="row">
          <th scope="col" className={`lookback ${headerCellLook}`}>lookback</th>
          <th scope="col" className={`trades ${headerCellLook}`}>trades</th>
          <th scope="col" className={`buys ${headerCellLook}`}>buys</th>
          <th scope="col" className={`sells ${headerCellLook}`}>sells</th>
          <th scope="col" className={`volume ${headerCellLook}`}>volume</th>
          <th scope="col" className={`vwap ${headerCellLook}`}>vwap</th>
          <th scope="col" className={`change ${headerCellLook}`}>change</th>
        </tr>
      </thead>
      <tbody className="body">
        {rows.map(row =>
          <tr key={row.lookback.key} className="row hover-approached">
            <th scope="row" className={rowHeaderLook}>{row.lookback.display}</th>
            <td className={numberCellLook}>{row.trades.display}</td>
            <td className={numberCellLook}>{row.buys.display}</td>
            <td className={numberCellLook}>{row.sells.display}</td>
            <td className={numberCellLook}>{row.volume.display}</td>
            <td className={numberCellLook}>{row.vwap.display}</td>
            <td className={numberCellLook}>{row.change.display}</td>
          </tr>)}
      </tbody>
    </table>
  </section>;
};
