import {not} from '@ryandur/sand';
import {arrangements, drags, PixelSizes, tableActions} from '@components/DragSortableTable/model';
import {MountedTable, tableEvents} from '../tableBehavior';

const walkTo = ({store, standing, table}: MountedTable, row: string, to: number, heights: PixelSizes): void => {
  if (not(drags.anyHeld(store.state))) {
    const before = standing();
    tableEvents.tell(table, 'row-moved', {row, to, standing: before});
    store.dispatch(tableActions.rowWalkedTo({row, label: row, to, heights, standing: before}));
    tableEvents.tell(table, 'row-landed', {row, standing: arrangements.movedTo(before, row, to)});
  }
};

const beside = (
  {store, standing, table}: MountedTable, row: string, neighbor: string, heights: PixelSizes
): void => {
  const before = standing();
  store.dispatch(tableActions.rowMovedBeside({row, label: row, neighbor, heights, standing: before}));
  tableEvents.tell(table, 'row-moved', {row, to: before.indexOf(neighbor), standing: before});
};

export const rowMoves = {walkTo, beside};
