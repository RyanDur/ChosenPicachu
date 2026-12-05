import {TableFrameChange} from './table-frame-change';

export type TableFrameState = {
  readonly frameMarkup?: string;
  readonly frame?: HTMLIFrameElement;
  readonly body?: HTMLElement;
  readonly height?: number;
  readonly choicesApplied: boolean;
};

const initial: TableFrameState = {choicesApplied: false};

const reduce = (state: TableFrameState, change: TableFrameChange): TableFrameState => {
  switch (change.type) {
    case 'assembled': return {...state, frameMarkup: change.frameMarkup};
    case 'loaded': return {...state, frame: change.frame, body: change.body, choicesApplied: false};
    case 'grown': return {...state, height: change.height};
    case 'choicesApplied': return {...state, choicesApplied: true};
  }
};

type TableFrameModule = {
  initial: TableFrameState;
  reduce: (state: TableFrameState, change: TableFrameChange) => TableFrameState;
};

export const tableFrame: TableFrameModule = {initial, reduce};
