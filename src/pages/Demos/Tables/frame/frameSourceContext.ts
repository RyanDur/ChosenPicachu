import {createContext} from 'react';
import {Result} from '@ryandur/sand';
import {FeedSettings} from '@components/market';
import {emptyFrameSource} from './emptyFrameSource';

export type FrameSource = {
  title: string;
  assembled: (environment: FeedSettings) => Result.Async<string, unknown>;
  movesColumns: boolean;
  movesRows: boolean;
  ordersRows: boolean;
  resizesColumns: boolean;
};

export const FrameSourceContext = createContext<FrameSource>(emptyFrameSource);
