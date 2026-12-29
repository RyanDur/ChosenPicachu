import {asyncResult, Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';

const assembled = (environment: FeedSettings): Result.Async<string, unknown> =>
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
