import {TableFrameChange} from './table-frame-change';
import {reducers} from '@components/store';

export type TableFrameState = {
  readonly frameMarkup?: string;
  readonly frame?: HTMLIFrameElement;
  readonly body?: HTMLElement;
  readonly height?: number;
  readonly waitingForTheFrame: boolean;
};

const initial: TableFrameState = {waitingForTheFrame: true};

const reduce = reducers.from<TableFrameState, TableFrameChange>({
  assembled: (state, {frameMarkup}): TableFrameState => ({...state, frameMarkup}),
  loaded: (state, {frame, body}): TableFrameState => ({...state, frame, body, waitingForTheFrame: true}),
  grown: (state, {height}): TableFrameState => ({...state, height}),
  choicesApplied: (state): TableFrameState => ({...state, waitingForTheFrame: false}),
  gaveUpWaiting: (state, {body}): TableFrameState => body === state.body ? {...state, waitingForTheFrame: false} : state
});

type TableFrameStateModule = {
  initial: TableFrameState;
  reduce: (state: TableFrameState, change: TableFrameChange) => TableFrameState;
};

export const tableFrameState: TableFrameStateModule = {initial, reduce};
