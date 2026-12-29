import {asyncResult, Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';

const assembled = (environment: FeedSettings): Result.Async<string, unknown> =>
  asyncResult(import('./arrangedRowsAssembly'))
    .map(({arrangedRowsAssembly}) => arrangedRowsAssembly.document(environment));

export const arrangedRowsFrame = {
  title: 'the table whose rows move, in vanilla',
  assembled,
  movesColumns: true,
  movesRows: true,
  ordersRows: false,
  resizesColumns: false
};
