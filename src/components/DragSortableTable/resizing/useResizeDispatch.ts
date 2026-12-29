import {Resized, TableAction} from '../model';
import {resizeDispatch} from './resizeDispatch';
import {useTableDispatch, useTableNow} from '../Context';

export const useResizeDispatch = (onColumnResized?: (resized: Resized) => void): (action: TableAction) => void =>
  resizeDispatch.reporting(useTableDispatch(), useTableNow(), onColumnResized);
