import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '../../../../Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./arranged-columns-assembly'))
    .map(({arrangedColumnsAssembly}) => arrangedColumnsAssembly.document(environment));

export const arrangedColumnsFrame = {
  title: 'the table whose columns move, in vanilla',
  assembled,
  movesColumns: true,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false,
  carriesTrades: false
};
