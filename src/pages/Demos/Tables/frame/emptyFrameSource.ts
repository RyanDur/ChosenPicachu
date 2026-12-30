import {asyncFailure} from '@ryandur/sand';
import type {FrameSource} from './frameSourceContext';

export const emptyFrameSource: FrameSource = {
  title: '',
  assembled: () => asyncFailure('no table was given to the frame'),
  movesColumns: false,
  movesRows: false,
  ordersRows: false,
  resizesColumns: false
};
