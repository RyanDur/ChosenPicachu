import {asyncFailure} from '@ryandur/sand';
import type {FrameSource} from './tableFrameSource';

export const noTableGiven: FrameSource = {
  title: '',
  assembled: () => asyncFailure('no table was given to the frame'),
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false
};
