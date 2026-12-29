import {actions} from '@components/store';
type Assembled = {readonly type: 'assembled'; readonly frameMarkup: string};
type Loaded = {readonly type: 'loaded'; readonly frame: HTMLIFrameElement; readonly body: HTMLElement};
type Grown = {readonly type: 'grown'; readonly height: number};
type ChoicesApplied = {readonly type: 'choicesApplied'};
type GaveUpWaiting = {readonly type: 'gaveUpWaiting'; readonly body: HTMLElement};

export type TableFrameChange = Assembled | Loaded | Grown | ChoicesApplied | GaveUpWaiting;

const change = actions.creatorsOf<TableFrameChange>();

export const tableFrameChange = {
  assembled: change('assembled'),
  loaded: change('loaded'),
  grown: change('grown'),
  choicesApplied: change('choicesApplied'),
  gaveUpWaiting: change('gaveUpWaiting')
};
