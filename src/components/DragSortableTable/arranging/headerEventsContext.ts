import {createContext} from 'react';
import {Maybe} from '@ryandur/sand';
import {Direction, Resized} from '../model';

export type ColumnMoved = {readonly column: string; readonly to: number};
export type ColumnLanded = {readonly column: string; readonly order: readonly string[]};
export type Sorted = {readonly column: string; readonly direction: Maybe<Direction>};

export type HeaderEvents = {
  readonly onColumnMoved?: (moved: ColumnMoved) => void;
  readonly onColumnLanded?: (landed: ColumnLanded) => void;
  readonly onSorted?: (sorted: Sorted) => void;
  readonly onColumnResized?: (resized: Resized) => void;
};

export const HeaderEventsContext = createContext<HeaderEvents>({});
