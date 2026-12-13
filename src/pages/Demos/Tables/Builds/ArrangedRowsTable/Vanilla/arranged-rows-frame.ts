import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./arranged-rows-assembly'))
    .map(({arrangedRowsAssembly}) => arrangedRowsAssembly.document(environment));

export const arrangedRowsFrame = {
  title: 'the table whose rows move, in vanilla',
  assembled,
  movesColumns: true,
  movesRows: true,
  ordersRows: false,
  resizesColumns: false,
  carriesTrades: false
};
