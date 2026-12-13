import {createContext} from 'react';
import {Result} from '@ryandur/sand';
import {Exchange} from '@pages/Demos/Market';
import {liveFrame} from './live-frame';

export type FrameSource = {
  title: string;
  assembled: (environment: Exchange) => Result.Async<string, unknown>;
  movesColumns: boolean;
  movesRows: boolean;
  ordersRows: boolean;
  resizesColumns: boolean;
  carriesTrades: boolean;
};

export const TableFrameSource = createContext<FrameSource>(liveFrame);
