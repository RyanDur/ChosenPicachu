import {SortBuild} from './sort-build';
import buildSource from '../Frame/Vanilla/Eager.ts?sample';
import headerSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import rowSource from '@components/DragSortableTable/RowHeader.tsx?sample';

export const eagerBuild: SortBuild = {
  buildSource,
  headerSource,
  rowSource
};
