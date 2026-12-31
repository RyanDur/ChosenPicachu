import {maybe} from '@ryandur/sand';
import {arrangements, PixelSizes, survey, tableActions} from '@components/DragSortableTable/model';
import {MountedTable, tableEvents} from '../tableBehavior';

const walkTo = ({store, order, table}: MountedTable, name: string, to: number, widths: PixelSizes): void => {
  if (maybe(store.state.drag).isNothing) {
    const before = order();
    tableEvents.tell(table, 'column-moved', {column: name, to});
    store.dispatch(tableActions.columnWalkedTo({name, to, widths, order: before}));
    tableEvents.tell(table, 'column-landed', {column: name, order: arrangements.movedTo(before, name, to)});
  }
};

const moveBeside = (
  {store, order, table}: MountedTable, name: string, neighbor: string, widths: PixelSizes
): void => {
  const before = order();
  store.dispatch(tableActions.columnMovedBeside({name, neighbor, widths, order: before}));
  tableEvents.tell(table, 'column-moved',
    {column: name, to: survey.interior(before.indexOf(neighbor), before.length)});
};

export const columnMoves = {walkTo, moveBeside};
