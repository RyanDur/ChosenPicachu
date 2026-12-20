import {TableFrameChange} from './table-frame-change';
import {unions} from '@components/unions';

export type TableFrameState = {
  readonly frameMarkup?: string;
  readonly frame?: HTMLIFrameElement;
  readonly body?: HTMLElement;
  readonly height?: number;
  readonly waitingForTheFrame: boolean;
};

const initial: TableFrameState = {waitingForTheFrame: true};

const reduce = (state: TableFrameState, change: TableFrameChange): TableFrameState => unions.caseOf(change, 'type', {
  assembled: ({frameMarkup}): TableFrameState => ({...state, frameMarkup}),
  loaded: ({frame, body}): TableFrameState => ({...state, frame, body, waitingForTheFrame: true}),
  grown: ({height}): TableFrameState => ({...state, height}),
  choicesApplied: (): TableFrameState => ({...state, waitingForTheFrame: false}),
  gaveUpWaiting: ({body}): TableFrameState => body === state.body ? {...state, waitingForTheFrame: false} : state
});

type TableFrameModule = {
  initial: TableFrameState;
  reduce: (state: TableFrameState, change: TableFrameChange) => TableFrameState;
};

export const tableFrame: TableFrameModule = {initial, reduce};
