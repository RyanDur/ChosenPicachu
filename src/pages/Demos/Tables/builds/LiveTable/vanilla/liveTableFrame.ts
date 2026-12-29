import {asyncResult, Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';

const assembled = (environment: FeedSettings): Result.Async<string, unknown> =>
  asyncResult(import('./liveTableAssembly')).map(({liveTableAssembly}) => liveTableAssembly.document(environment));

export const liveTableFrame = {
  title: 'the live table, in vanilla',
  assembled,
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false
};
