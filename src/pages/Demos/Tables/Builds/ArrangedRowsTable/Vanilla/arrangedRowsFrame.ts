import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '@components/market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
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
