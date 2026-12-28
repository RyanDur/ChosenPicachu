import {reducers} from '@components/store';
import {PlainFoldChange} from './plain-fold-change';

export type PlainFoldState = {
  readonly foldMarkup?: string;
  readonly body?: HTMLElement;
  readonly height?: number;
};

const initial: PlainFoldState = {};

const reduce = reducers.from<PlainFoldState, PlainFoldChange>({
  assembled: (state, {foldMarkup}): PlainFoldState => ({...state, foldMarkup}),
  loaded: (state, {body}): PlainFoldState => ({...state, body}),
  grown: (state, {height}): PlainFoldState => ({...state, height})
});

type PlainFoldStateModule = {
  initial: PlainFoldState;
  reduce: (state: PlainFoldState, change: PlainFoldChange) => PlainFoldState;
};

export const plainFoldState: PlainFoldStateModule = {initial, reduce};
