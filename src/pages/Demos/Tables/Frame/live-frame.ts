import {asyncResult, Result} from '@ryandur/sand';
import {Exchange} from '@pages/Demos/Market';

const assembled = (environment: Exchange): Result.Async<string, unknown> =>
  asyncResult(import('./assemble')).map(({frameAssembly}) => frameAssembly.document(environment));

export const liveFrame = {
  title: 'the living table, in vanilla',
  prefetch: (): void => {
    asyncResult(import('./assemble'));
  },
  assembled,
  movesColumns: true,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false,
  carriesTrades: false
};
