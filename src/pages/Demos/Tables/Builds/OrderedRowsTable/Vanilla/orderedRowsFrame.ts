import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./orderedRowsAssembly'))
    .map(({orderedRowsAssembly}) => orderedRowsAssembly.document(environment));

export const orderedRowsFrame = {
  title: 'the table ordered by a measure, in vanilla',
  prefetch: (): void => {
    asyncResult(import('./orderedRowsAssembly'));
  },
  assembled,
  movesColumns: true,
  movesRows: true,
  ordersRows: true,
  resizesColumns: false
};
