import {TableFrameChange} from './table-frame-change';

export type TableFrameState = {
  readonly frameMarkup?: string;
  readonly frame?: HTMLIFrameElement;
  readonly body?: HTMLElement;
  readonly height?: number;
  readonly waitingForTheFrame: boolean;
};

const initial: TableFrameState = {waitingForTheFrame: true};

const reduce = (state: TableFrameState, change: TableFrameChange): TableFrameState => {
  switch (change.type) {
    case 'assembled': return {...state, frameMarkup: change.frameMarkup};
    case 'loaded': return {...state, frame: change.frame, body: change.body, waitingForTheFrame: true};
    case 'grown': return {...state, height: change.height};
    case 'choicesApplied': return {...state, waitingForTheFrame: false};
    case 'gaveUpWaiting': return change.body === state.body ? {...state, waitingForTheFrame: false} : state;
  }
};

type TableFrameModule = {
  initial: TableFrameState;
  reduce: (state: TableFrameState, change: TableFrameChange) => TableFrameState;
};

export const tableFrame: TableFrameModule = {initial, reduce};
