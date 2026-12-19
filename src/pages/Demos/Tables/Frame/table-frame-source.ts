import {createContext} from 'react';
import {Result} from '@ryandur/sand';
import {Exchange} from '@pages/Demos/Market';
import {noTableGiven} from './no-table-given';

export type FrameSource = {
  title: string;
  assembled: (environment: Exchange) => Result.Async<string, unknown>;
  movesColumns: boolean;
  movesRows: boolean;
  ordersRows: boolean;
  resizesColumns: boolean;
};

export const TableFrameSource = createContext<FrameSource>(noTableGiven);
