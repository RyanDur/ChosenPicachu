import {Result} from '@ryandur/sand';
import {Exchange} from '@pages/Demos/Market';

export type FrameSource = {
  title: string;
  assembled: (environment: Exchange) => Result.Async<string, unknown>;
  movesColumns: boolean;
  movesRows: boolean;
  ordersRows: boolean;
  resizesColumns: boolean;
};
