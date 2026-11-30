import {SortBuild} from './sort-build';
import buildSource from '../Frame/Eager.ts?sample';
import tableSource from '../Builds/EagerTable/EagerTable.tsx?sample';
import headerSource from '@components/DragSortableTable/DraggableColumn.tsx?sample';
import rowSource from '@components/DragSortableTable/RowHeader.tsx?sample';

export const eagerBuild: SortBuild = {
  react: 'Builds/EagerTable',
  vanilla: 'Frame/Eager.ts',
  tableSource,
  buildSource,
  headerSource,
  rowSource
};
