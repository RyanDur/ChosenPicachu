import {has, maybe} from '@ryandur/sand';
import {FeedSettings} from '@components/market';
import {cells, Measures} from '@components/market/lookbacks';
import {marketSnapshot} from '../marketSnapshot';

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => {
      cell.textContent = rows[at][cells.numberNames[column]].display;
    }));

type FillHandlers = {
  arrived: (rows: readonly Measures[]) => void;
  refused: () => void;
  unasked: () => void;
};

const ask = ({tradeHistory, tradeProduct}: FeedSettings, handlers: FillHandlers): void => {
  maybe(tradeHistory, has).either(
    base => marketSnapshot.taken(base, tradeProduct).onSuccess(handlers.arrived).onFailure(handlers.refused),
    handlers.unasked);
};

export const marketFill = {write, ask};
