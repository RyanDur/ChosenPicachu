import {ComponentProps, FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classes, useHydrated} from '@components';
import {useHeaderEvents} from './useHeaderEvents';
import {useTableDispatch} from './useTableDispatch';
import {useTableRead} from './useTableRead';
import {
  arrangements,
  arrows,
  ColumnDrag,
  Grab,
  lifting,
  looks,
  Moving,
  PixelSizes,
  shares,
  Survey,
  survey,
  tableActions,
  tableReads,
  tableState,
  travel
} from './model';
import './Header.css';
import './motion.css';

export const DraggableColumn: FC<ComponentProps<'th'> & {column: string}> = ({
  column,
  className,
  children,
  ...th
}) => {
  const dispatch = useTableDispatch();
  const {onColumnMoved, onColumnLanded} = useHeaderEvents();
  const order = useTableRead(tableReads.order);
  const standing = useTableRead(tableReads.standing);
  const {sorted, data} = useTableRead(tableReads.columnNamed(column))
    .orElse(tableReads.unknownColumn(column));
  const width = useTableRead(tableReads.widthOfColumn(column));
  const {settlingFrom, shoved} = useTableRead(tableReads.columnTraces(column));
  const carried = useTableRead(tableReads.columnHeld(column));
  const drag = useTableRead(tableReads.columnDrag(column));
  const seat = useTableRead(tableReads.seatOfColumn(column));
  const drift = useTableRead(tableReads.driftOfColumn(column));
  const settling = useTableRead(tableReads.settlingOfColumnIn(column, order));
  const count = useTableRead(tableReads.columnCount);
  const travels = useTableRead(tableReads.columnTravels(column));
  const movable = useHydrated() && travels;

  const landedIn = (started: readonly string[], landing: readonly string[]): void => {
    if (arrangements.reordered(started, landing)) {
      maybe(onColumnLanded).map(tellLanded => tellLanded({column, order: landing}));
    }
  };
  const walkedTo = (to: number, widths: PixelSizes): void => {
    dispatch(tableActions.columnWalkedTo(column, to, widths, order));
    maybe(onColumnMoved).map(tellMoved => tellMoved({column, to}));
    landedIn(order, arrangements.movedTo(order, column, to));
  };
  const beside = (neighbor: string, bounds: Survey): void => {
    const to = survey.interior(order.indexOf(neighbor), count);
    dispatch(tableActions.columnMovedBeside(column, neighbor, bounds.columnWidths, order));
    maybe(onColumnMoved).map(tellMoved => tellMoved({column, to}));
  };

  const lift = (grab: Grab): void => dispatch(tableActions.lifted({axis: 'column', held: column}, grab));
  const moved = (held: ColumnDrag) => (moving: Moving): void => {
    dispatch(tableActions.drifted(moving));
    travel.eager(survey.columnUnder(order, held.survey), column, neighbor => beside(neighbor, held.survey))(moving);
  };
  const release = (): void => {
    settling.map(settled => dispatch(tableActions.dropped({axis: 'column', held: column}, settled, {name: column, order})));
    drag.map(held => landedIn(tableState.orderAtLift(held), order));
  };

  return <th {...th}
    className={classes.of(
      className, ...looks.headerCell, ...looks.headerNeeds(movable, width),
      ...looks.motionStates(carried, settlingFrom, shoved))}
    scope="col"
    aria-label={data.label}
    aria-sort={sorted}
    tabIndex={movable ? 0 : undefined}
    onPointerDown={movable ? lifting.column(column, () => order, () => standing, lift) : undefined}
    {...travel.whileHeld(drag, moved, release)}
    onKeyDown={movable ? arrows.column(column, () => order, ({
      to,
      widths
    }) => walkedTo(to, widths)) : undefined}
    onAnimationEnd={() => dispatch(tableActions.settled({axis: 'column', held: column}))}
    style={{
      '--share': width.map(shares.width).orElse(undefined),
      ...looks.placement({seat, drift, settlingFrom, shove: shoved})
    }}>
    {children}
  </th>;
};
