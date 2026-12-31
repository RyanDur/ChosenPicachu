import {arrows, pointerLift, tableActions} from '@components/DragSortableTable/model';
import {MountedTable, mountedTable, surveyedTable} from '../tableBehavior';
import {carry} from './carry';
import {columnMoves} from './columnMoves';

const gripping = (mounted: MountedTable, header: HTMLElement, held: string): void => {
  const {store, table, order, standing} = mounted;
  header.addEventListener('pointerdown', pointerLift.column(held, order,
    () => surveyedTable.of(table, order(), standing()), grab => carry.lift(mounted, {type: 'column', held}, grab)));
  carry.follow(header, mounted);
  header.addEventListener('keydown', arrows.column(held, order, () => surveyedTable.columnWidths(table, order()),
    ({to, widths}) => columnMoves.walkTo(mounted, held, to, widths)));
  header.addEventListener('animationend', () =>
    store.dispatch(tableActions.settled({carry: {type: 'column', held}})));
};

const wire = (mounted: MountedTable): void =>
  mountedTable.columnHeaders(mounted.table).forEach(header =>
    gripping(mounted, header, mountedTable.columnOfHeader(header)));

export const columnGrip = {wire};
