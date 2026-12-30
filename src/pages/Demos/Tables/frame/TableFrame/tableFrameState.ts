import {TableFrameChange} from './tableFrameChange';
import {reducers} from '@components/store';

export type TableFrameState = {
  readonly frameMarkup?: string;
  readonly frame?: HTMLIFrameElement;
  readonly body?: HTMLElement;
  readonly height?: number;
  readonly waitingForFrame: boolean;
};

const initial: TableFrameState = {waitingForFrame: true};

const reduce = reducers.from<TableFrameState, TableFrameChange>({
  assembled: (state, {frameMarkup}): TableFrameState => ({...state, frameMarkup}),
  loaded: (state, {frame, body}): TableFrameState => ({...state, frame, body, waitingForFrame: true}),
  grown: (state, {height}): TableFrameState => ({...state, height}),
  choicesApplied: (state): TableFrameState => ({...state, waitingForFrame: false}),
  gaveUpWaiting: (state, {body}): TableFrameState => body === state.body ? {...state, waitingForFrame: false} : state
});

type TableFrameStateModule = {
  initial: TableFrameState;
  reduce: (state: TableFrameState, change: TableFrameChange) => TableFrameState;
};

export const tableFrameState: TableFrameStateModule = {initial, reduce};
