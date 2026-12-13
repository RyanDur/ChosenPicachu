import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./still-frame')).map(({stillFrame}) => stillFrame.document(environment));

export const stillTableFrame = {
  title: 'the still table, in vanilla',
  assembled,
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false,
  carriesTrades: false
};
