import {maybe} from '@ryandur/sand';
import {arrows, pointerLift, tableActions} from '@components/DragSortableTable/model';
import {TableContext} from './context';
import {carry} from './carry';
import {frameRows} from './rows';
import {surveyedTable} from './surveyedTable';

const gripping = (context: TableContext, grip: HTMLElement, held: string): void => {
  const {store, table, order, standing, lifted, rowMoved} = context;
  grip.addEventListener('pointerdown', pointerLift.row(held, standing, () => surveyedTable.of(table, order(), standing()),
    grab => lifted({type: 'row', held}, grab)));
  carry.follow(grip, context);
  grip.addEventListener('keydown', arrows.row(held, standing, () => surveyedTable.rowHeights(table, standing()),
    nudge => rowMoved(held, nudge)));
  maybe(grip.closest('th')).map(header => header.addEventListener('animationend', () =>
    store.dispatch(tableActions.settled({carry: {type: 'row', held}}))));
};

export const rowGrip = (context: TableContext, grip: HTMLElement): void => {
  maybe(grip.closest('tr')).map(lane => gripping(context, grip, frameRows.named(lane)));
};
