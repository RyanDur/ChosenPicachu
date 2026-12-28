import {actions} from '@components/store';
type Assembled = {readonly type: 'assembled'; readonly foldMarkup: string};
type Loaded = {readonly type: 'loaded'; readonly body: HTMLElement};
type Grown = {readonly type: 'grown'; readonly height: number};

export type PlainFoldChange = Assembled | Loaded | Grown;

const change = actions.creatorsOf<PlainFoldChange>();

export const plainFoldChange = {
  assembled: change('assembled'),
  loaded: change('loaded'),
  grown: change('grown')
};
