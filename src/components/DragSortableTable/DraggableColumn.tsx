import {ComponentProps, FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classes, useHydration} from '@components';
import {
  useHeaderEvents, useTableDispatch, useTableMeasures, useTableNow, useTableRead, useMeasuringRef
} from './sortableTable';
import {selfMeasures} from './measurement';
import {
  arrangements,
  arrows,
  ColumnDrag,
  Grab,
  pointerLift,
  looks,
  measures,
  PointerPosition,
  PixelSizes,
  shares,
  Survey,
  survey,
  tableActions,
  tableReads,
  tableState,
  travel
} from './model';
import './ColumnHeader.css';
import './Motion.css';

export const DraggableColumn: FC<ComponentProps<'th'> & {column: string}> = ({
  column,
  className,
  children,
  ...th
}) => {
  const dispatch = useTableDispatch();
  const tableNow = useTableNow();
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
  const travels = useTableRead(tableReads.columnTravels(column));
  const movable = useHydration() && travels;
  const {measured} = useTableMeasures();
  const measuredHeader = useMeasuringRef(selfMeasures.header, column);

  const landed = (landing: readonly string[]): void => {
    maybe(onColumnLanded).map(tellLanded => tellLanded({column, order: landing}));
  };
  const walkedTo = (to: number, widths: PixelSizes): void => {
    if (maybe(tableNow().drag).isNothing) {
      dispatch(tableActions.columnWalkedTo({name: column, to, widths, order}));
      maybe(onColumnMoved).map(tellMoved => tellMoved({column, to}));
      const landing = arrangements.movedTo(order, column, to);
      if (arrangements.reordered(order, landing)) {
        landed(landing);
      }
    }
  };
  const beside = (neighbor: string, bounds: Survey): void => {
    dispatch(tableActions.columnMovedBeside({name: column, neighbor, widths: bounds.columnWidths, order}));
    tableState.placeInHand(tableNow(), column)
      .map(to => maybe(onColumnMoved).map(tellMoved => tellMoved({column, to})));
  };

  const lift = (grab: Grab): void => dispatch(tableActions.lifted({carry: {type: 'column', held: column}, grab}));
  const moved = (held: ColumnDrag) => (position: PointerPosition): void => {
    dispatch(tableActions.drifted(position));
    travel.eager(survey.columnUnder(order, held.survey), column, neighbor => beside(neighbor, held.survey))(position);
  };
  const release = (): void => {
    tableState.dragOfColumn(tableNow(), column).mBind(tableState.landing).map(landed);
    settling.map(settled => dispatch(tableActions.dropped({carry: {type: 'column', held: column}, from: settled, landing: {name: column, order}})));
  };

  return <th {...th} ref={measuredHeader}
    data-column={column}
    className={classes.of(
      className, 'header-cell cell', ...looks.headerNeeds(movable, width),
      ...looks.motionStates(carried, settlingFrom, shoved))}
    scope="col"
    aria-label={data.label}
    aria-sort={sorted}
    tabIndex={movable ? 0 : undefined}
    onPointerDown={movable ? event => maybe(measured().table).map(box => pointerLift.column(column, () => order,
      () => measures.surveyed(box, measured(), order, standing), lift)(event)) : undefined}
    {...travel.whileHeld(drag, moved, release)}
    onKeyDown={movable ? arrows.column(column, () => order, () => measures.columnWidths(measured(), order),
      ({to, widths}) => walkedTo(to, widths)) : undefined}
    onAnimationEnd={() => dispatch(tableActions.settled({carry: {type: 'column', held: column}}))}
    style={{
      '--share': width.map(shares.width).orElse(undefined),
      ...looks.placement({seat, drift, settlingFrom, shove: shoved})
    }}>
    <span className="ellipsis">{data.label}</span>
    {children}
  </th>;
};
