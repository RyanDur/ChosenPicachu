import {Resized, TableAction} from './model';
import {resizeDispatch} from './resizeDispatch';
import {useTableDispatch} from './useTableDispatch';
import {useTableNow} from './useTableNow';

export const useResizeDispatch = (onColumnResized?: (resized: Resized) => void): (action: TableAction) => void =>
  resizeDispatch.reporting(useTableDispatch(), useTableNow(), onColumnResized);
