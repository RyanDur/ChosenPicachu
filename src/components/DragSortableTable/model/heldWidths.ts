import {has, maybe, Maybe, not} from '@ryandur/sand';
import {ColumnWidths, shares} from './shares';

export type HeldWidths = {
  readonly widths?: ColumnWidths;
  readonly floors: ColumnWidths;
};

const measure = <State extends HeldWidths>(state: State, widths: ColumnWidths, floors: ColumnWidths): State =>
  ({...state, widths, floors});

const awaken = <State extends HeldWidths>(state: State, widths: ColumnWidths, floors: ColumnWidths): State =>
  has(state.widths) ? {...state, floors} : measure(state, widths, floors);

const give = <State extends HeldWidths>(state: State, widths: ColumnWidths, floors: ColumnWidths): State =>
  measure(state, shares.raisedToFloors(floors)(widths), floors);

const sameFloors = (held: ColumnWidths, measured: ColumnWidths): boolean =>
  Object.keys(held).length === Object.keys(measured).length
  && Object.entries(measured).every(([column, floor]) => held[column] === floor);

const takeFloors = <State extends HeldWidths>(state: State, floors: ColumnWidths): State =>
  has(state.widths) && not(sameFloors(state.floors, floors)) ? {...state, floors} : state;

const forget = <State extends HeldWidths>(state: State): State => ({...state, widths: undefined});

const of = ({widths}: HeldWidths): Maybe<ColumnWidths> => maybe(widths);

export const heldWidths = {
  measure,
  awaken,
  give,
  takeFloors,
  forget,
  of
};
