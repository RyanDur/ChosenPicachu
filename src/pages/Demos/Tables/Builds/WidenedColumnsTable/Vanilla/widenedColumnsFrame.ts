import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./widenedColumnsAssembly'))
    .map(({widenedColumnsAssembly}) => widenedColumnsAssembly.document(environment));

export const widenedColumnsFrame = {
  title: 'the table whose columns resize, in vanilla',
  prefetch: (): void => {
    asyncResult(import('./widenedColumnsAssembly'));
  },
  assembled,
  movesColumns: true,
  movesRows: true,
  ordersRows: true,
  resizesColumns: true
};
