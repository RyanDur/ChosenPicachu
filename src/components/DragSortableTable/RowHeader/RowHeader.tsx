import {ComponentProps, FC, useMemo} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {
  useBodyEvents, useTableDispatch, useTableMeasures, useTableNow, useTableRead, useMeasuringRef
} from '../sortableTable';
import {
  Grab, PointerPosition, PixelSizes, arrangements, arrows, RowDrag, Survey, tableActions, tableReads, drags,
  survey, looks, travel, pointerLift, measures
} from '../model';
import {RowGrip} from './RowGrip';
import {selfMeasures} from '../measurement';
import '../Motion.css';

export const RowHeader: FC<ComponentProps<'th'> & {column: string; row: string; label: string}> = ({column, row, label, className, ...th}) => {
  const dispatch = useTableDispatch();
  const tableNow = useTableNow();
  const {onRowMoved, onRowLanded, onRowCarriedHome} = useBodyEvents();
  const order = useTableRead(tableReads.order);
  const motion = useTableRead(tableReads.motionOfCell(column, row));
  const standing = useTableRead(tableReads.standing);
  const position = useTableRead(tableReads.positionOfRow(row));
  const drag = useTableRead(tableReads.rowDrag(row));
  const offset = useTableRead(tableReads.rowOffsetIn(row, standing));
  const {measured} = useTableMeasures();
  const cellKey = useMemo(() => ({column, row}), [column, row]);
  const measuredCell = useMeasuringRef(selfMeasures.rowHeader, cellKey);
  const measuredGrip = useMeasuringRef(selfMeasures.rowGrip, column);

  const landed = (landing: readonly string[]): void => {
    maybe(onRowLanded).map(tellLanded => tellLanded({row, standing: landing}));
  };
  const carriedHome = (): void => {
    maybe(onRowCarriedHome).map(tellCarriedHome => tellCarriedHome({row, standing}));
  };
  const walkedTo = (to: number, heights: PixelSizes): void => {
    if (maybe(tableNow().drag).isNothing) {
      dispatch(tableActions.rowWalkedTo({row, label, to, heights, standing}));
      maybe(onRowMoved).map(tellMoved => tellMoved({row, to, standing}));
      landed(arrangements.movedTo(standing, row, to));
    }
  };
  const beside = (neighbor: string, bounds: Survey): void => {
    const to = standing.indexOf(neighbor);
    dispatch(tableActions.rowMovedBeside({row, label, neighbor, heights: bounds.rowHeights, standing}));
    maybe(onRowMoved).map(tellMoved => tellMoved({row, to, standing}));
  };

  const lift = (grab: Grab): void => dispatch(tableActions.lifted({carry: {type: 'row', held: row}, grab}));
  const moved = (held: RowDrag) => (position: PointerPosition): void => {
    dispatch(tableActions.drifted(position));
    travel.eager(survey.rowUnder(standing, held.survey), row, neighbor => beside(neighbor, held.survey))(position);
  };
  const release = (): void => {
    drag.map(held => drags.rowLanding(held, standing).either(landed, carriedHome));
    offset.map(from => dispatch(tableActions.dropped({carry: {type: 'row', held: row}, from, landing: {name: label, order: standing}})));
  };

  return <th {...th} ref={measuredCell} scope="row" aria-label={label}
    onAnimationEnd={() => dispatch(tableActions.settled({carry: {type: 'row', held: row}}))}
    className={classes.of(className, 'row-header cell ruled-cell', ...looks.motionStates(motion))}
    style={looks.placement(motion)}>
    <RowGrip position={position} ref={measuredGrip}
      onPointerDown={event => maybe(measured().table).map(box => pointerLift.row(row, () => standing,
        () => measures.surveyed(box, measured(), order, standing), lift)(event))}
      {...travel.whileHeld(drag, moved, release)}
      onKeyDown={arrows.row(row, () => standing, () => measures.rowHeights(measured(), standing),
        ({to, heights}) => walkedTo(to, heights))}/>
    {label}
  </th>;
};
