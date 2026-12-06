import {unions} from '@components/unions';
import {PlainFoldChange} from './plain-fold-change';

export type PlainFoldState = {
  readonly foldMarkup?: string;
  readonly body?: HTMLElement;
  readonly height?: number;
};

const initial: PlainFoldState = {};

const reduce = (state: PlainFoldState, change: PlainFoldChange): PlainFoldState => unions.caseOf(change, 'type', {
  assembled: ({foldMarkup}): PlainFoldState => ({...state, foldMarkup}),
  loaded: ({body}): PlainFoldState => ({...state, body}),
  grown: ({height}): PlainFoldState => ({...state, height})
});

type PlainFoldModule = {
  initial: PlainFoldState;
  reduce: (state: PlainFoldState, change: PlainFoldChange) => PlainFoldState;
};

export const plainFold: PlainFoldModule = {initial, reduce};
