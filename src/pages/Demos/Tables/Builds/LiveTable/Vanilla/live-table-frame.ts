import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./live-table-assembly')).map(({liveTableAssembly}) => liveTableAssembly.document(environment));

export const liveTableFrame = {
  title: 'the live table, in vanilla',
  assembled,
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false,
  carriesTrades: true
};
