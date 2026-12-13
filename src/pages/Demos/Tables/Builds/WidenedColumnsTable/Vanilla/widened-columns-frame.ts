import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./widened-columns-assembly'))
    .map(({widenedColumnsAssembly}) => widenedColumnsAssembly.document(environment));

export const widenedColumnsFrame = {
  title: 'the table whose columns resize, in vanilla',
  prefetch: (): void => {
    asyncResult(import('./widened-columns-assembly'));
  },
  assembled,
  movesColumns: true,
  movesRows: true,
  ordersRows: true,
  resizesColumns: true,
  carriesTrades: false
};
