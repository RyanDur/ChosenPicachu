import {maybe} from '@ryandur/sand';
import {arrows, pointerLift} from '@components/DragSortableTable/model';
import {TableContext} from './context';
import {carry} from './carry';
import {frameRows} from './rows';
import {surveyedTable} from './surveyedTable';

const gripping = (context: TableContext, grip: HTMLElement, held: string): void => {
  const {table, order, standing, lifted, rowNudged, rowMoved} = context;
  grip.addEventListener('pointerdown', pointerLift.row(held, standing, () => surveyedTable.of(table, order(), standing()),
    grab => lifted({type: 'row', held}, grab)));
  carry.follow(grip, context);
  grip.addEventListener('keydown', arrows.row(held, standing, () => surveyedTable.rowHeights(table, standing()), {
    nudged: nudge => rowNudged(held, nudge), moved: nudge => rowMoved(held, nudge)
  }));
};

export const rowGrip = (context: TableContext, grip: HTMLElement): void => {
  maybe(grip.closest('tr')).map(lane => gripping(context, grip, frameRows.named(lane)));
};
