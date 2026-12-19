import {FC} from 'react';
import {headerCellLook} from './headerCellLook';
import {rowHeaderLook} from './rowHeaderLook';
import {NumberCell} from './NumberCell';
import {useTableSnapshot} from './useTableSnapshot';
import '../still-table.css';

export const StillTable: FC = () => {
  const {rows, busy} = useTableSnapshot();
  return <section aria-label="the still table" className="still-table focus-ringed" tabIndex={0}>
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
            <NumberCell row={row} measure="trades"/>
            <NumberCell row={row} measure="buys"/>
            <NumberCell row={row} measure="sells"/>
            <NumberCell row={row} measure="volume"/>
            <NumberCell row={row} measure="vwap"/>
            <NumberCell row={row} measure="change"/>
          </tr>)}
      </tbody>
    </table>
  </section>;
};
