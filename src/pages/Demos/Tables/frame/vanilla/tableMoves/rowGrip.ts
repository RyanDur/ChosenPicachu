import {maybe} from '@ryandur/sand';
import {arrows, pointerLift, tableActions} from '@components/DragSortableTable/model';
import {MountedTable, surveyedTable} from '../tableBehavior';
import {carry} from './carry';
import {rowMoves} from './rowMoves';

const gripping = (mounted: MountedTable, grip: HTMLElement, held: string): void => {
  const {store, table, order, standing} = mounted;
  grip.addEventListener('pointerdown', pointerLift.row(held, standing,
    () => surveyedTable.of(table, order(), standing()), grab => carry.lift(mounted, {type: 'row', held}, grab)));
  carry.follow(grip, mounted);
  grip.addEventListener('keydown', arrows.row(held, standing, () => surveyedTable.rowHeights(table, standing()),
    ({to, heights}) => rowMoves.walkTo(mounted, held, to, heights)));
  maybe(grip.closest('th')).map(header => header.addEventListener('animationend', () =>
    store.dispatch(tableActions.settled({carry: {type: 'row', held}}))));
};

const wire = (mounted: MountedTable): void =>
  mounted.lanes.forEach((lane, row) =>
    [...lane.querySelectorAll('button')].filter(button => button.hasAttribute('data-row-grip'))
      .forEach(grip => gripping(mounted, grip, row)));

export const rowGrip = {wire};
