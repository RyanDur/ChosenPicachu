import {has, maybe} from '@ryandur/sand';
import {cells, Exchange, Measures} from '../../../../Market';
import {marketSnapshot} from '../snapshot';

const write = (table: HTMLTableElement, rows: readonly Measures[]): void =>
  [...table.tBodies[0].rows].forEach((row, at) =>
    [...row.cells].slice(1).forEach((cell, column) => {
      cell.textContent = rows[at][cells.numberNames[column]].display;
    }));

type Told = {
  arrived: (rows: readonly Measures[]) => void;
  refused: () => void;
  unasked: () => void;
};

const fill = ({tradeHistory, tradeProduct}: Exchange, told: Told): void => {
  maybe(tradeHistory, has).either(
    base => marketSnapshot.taken(base, tradeProduct).onSuccess(told.arrived).onFailure(told.refused),
    told.unasked);
};

export const marketFill = {write, ask: fill};
