import {createContext} from 'react';

export type RowMoved = {readonly row: string; readonly to: number; readonly standing: readonly string[]};
export type RowLanded = {readonly row: string; readonly standing: readonly string[]};
export type RowCarriedHome = {readonly row: string; readonly standing: readonly string[]};

export type BodyEvents = {
  readonly onRowMoved?: (moved: RowMoved) => void;
  readonly onRowLanded?: (landed: RowLanded) => void;
  readonly onRowCarriedHome?: (carriedHome: RowCarriedHome) => void;
};

export const BodyEventsContext = createContext<BodyEvents>({});
