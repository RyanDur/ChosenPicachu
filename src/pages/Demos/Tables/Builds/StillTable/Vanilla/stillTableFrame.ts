import {asyncResult, Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';

const assembled = (environment: FeedSettings): Result.Async<string, unknown> =>
  asyncResult(import('./stillFrame')).map(({stillFrame}) => stillFrame.document(environment));

export const stillTableFrame = {
  title: 'the still table, in vanilla',
  assembled,
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false
};
