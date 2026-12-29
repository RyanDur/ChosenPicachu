import {asyncResult, Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';

const assembled = (environment: FeedSettings): Result.Async<string, unknown> =>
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
