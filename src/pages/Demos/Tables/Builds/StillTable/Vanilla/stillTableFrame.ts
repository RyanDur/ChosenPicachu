import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '@components/market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./stillFrame')).map(({stillFrame}) => stillFrame.document(environment));

export const stillTableFrame = {
  title: 'the still table, in vanilla',
  assembled,
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false
};
