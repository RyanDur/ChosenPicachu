import {asyncResult, Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';

const assembled = (environment: FeedSettings): Result.Async<string, unknown> =>
  asyncResult(import('./arrangedColumnsAssembly'))
    .map(({arrangedColumnsAssembly}) => arrangedColumnsAssembly.document(environment));

export const arrangedColumnsFrame = {
  title: 'the table whose columns move, in vanilla',
  assembled,
  movesColumns: true,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false
};
