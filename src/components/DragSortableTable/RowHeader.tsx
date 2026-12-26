import {ComponentProps, FC, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {useBodyEvents} from './useBodyEvents';
import {useTableDispatch} from './useTableDispatch';
import {useTableMeasures} from './useTableMeasures';
import {useTableRead} from './useTableRead';
import {
  Grab, Moving, PixelSizes, arrangements, arrows, RowDrag, Survey, tableActions, tableReads, tableState, survey, looks,
  travel, lifting, measures
} from './model';
import {RowGrip} from './RowGrip';
import {useSelfMeasured} from './useSelfMeasured';
import {selfMeasures} from './measuring';
import './motion.css';

export const RowHeader: FC<ComponentProps<'th'> & {column: string; row: string; label: string}> = ({column, row, label, className, ...th}) => {
  const dispatch = useTableDispatch();
  const {onRowMoved, onRowLanded, onRowCarriedHome} = useBodyEvents();
  const order = useTableRead(tableReads.order);
  const columnCarried = useTableRead(tableReads.columnHeld(column));
  const carried = useTableRead(tableReads.rowHeld(row));
  const {settlingFrom, shoved} = useTableRead(tableReads.rowTraces(row));
  const standing = useTableRead(tableReads.standing);
  const position = useTableRead(tableReads.positionOfRow(row));
  const drag = useTableRead(tableReads.rowDrag(row));
  const columnSeat = useTableRead(tableReads.seatOfColumn(column));
  const rowSeat = useTableRead(tableReads.seatOfRow(row));
  const columnDrift = useTableRead(tableReads.driftOfColumn(column));
  const rowDrift = useTableRead(tableReads.driftOfRow(row));
  const settling = useTableRead(tableReads.settlingOfRowIn(row, standing));
  const {measured} = useTableMeasures();
  const cellKey = useMemo(() => ({column, row}), [column, row]);
  const measuredCell = useSelfMeasured(selfMeasures.rowHeader, cellKey);
  const measuredGrip = useSelfMeasured(selfMeasures.rowGrip, column);
  const seat = columnSeat.or(() => rowSeat);
  const drift = columnDrift.or(() => rowDrift);

  const landed = (landing: readonly string[]): void => {
    maybe(onRowLanded).map(tellLanded => tellLanded({row, standing: landing}));
  };
  const carriedHome = (): void => {
    maybe(onRowCarriedHome).map(tellCarriedHome => tellCarriedHome({row, standing}));
  };
  const nudged = (to: number, heights: PixelSizes): void =>
    dispatch(tableActions.rowWalkedTo({row, label, to, heights, standing}));
  const arrived = (to: number): void => {
    maybe(onRowMoved).map(tellMoved => tellMoved({row, to, standing}));
    landed(arrangements.movedTo(standing, row, to));
  };
  const beside = (neighbor: string, bounds: Survey): void => {
    const to = standing.indexOf(neighbor);
    dispatch(tableActions.rowMovedBeside({row, label, neighbor, heights: bounds.rowHeights, standing}));
    maybe(onRowMoved).map(tellMoved => tellMoved({row, to, standing}));
  };

  const lift = (grab: Grab): void => dispatch(tableActions.lifted({carry: {type: 'row', held: row}, grab}));
  const moved = (held: RowDrag) => (moving: Moving): void => {
    dispatch(tableActions.drifted(moving));
    travel.eager(survey.rowUnder(standing, held.survey), row, neighbor => beside(neighbor, held.survey))(moving);
  };
  const release = (): void => {
    drag.map(held => tableState.rowLanding(held, standing).either(landed, carriedHome));
    settling.map(settled => dispatch(tableActions.dropped({carry: {type: 'row', held: row}, from: settled, landing: {name: label, order: standing}})));
  };

  return <th {...th} ref={measuredCell} scope="row" aria-label={label}
    onAnimationEnd={() => dispatch(tableActions.settled({carry: {type: 'row', held: row}}))}
    className={classes.of(
      className, ...looks.rowHeaderCell, ...looks.cellNeeds,
      ...looks.motionStates(columnCarried || carried, settlingFrom, shoved))}
    style={looks.placement({seat, drift, settlingFrom, shove: shoved})}>
    <RowGrip position={position} ref={measuredGrip}
      onPointerDown={event => maybe(measured().table).map(box => lifting.row(row, () => standing,
        () => measures.surveyed(box, measured(), order, standing), lift)(event))}
      {...travel.whileHeld(drag, moved, release)}
      onKeyDown={arrows.row(row, () => standing, () => measures.rowHeights(measured(), standing), {
        nudged: ({to, heights}) => nudged(to, heights),
        moved: ({to}) => arrived(to)
      })}/>
    {label}
  </th>;
};
