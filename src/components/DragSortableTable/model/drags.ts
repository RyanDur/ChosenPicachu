import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {arrangements} from './arrangements';
import {CellOffset} from './cellOffset';
import {Grab} from './pointerLift';
import {Survey, survey} from './survey';
import {Drift, PointerPosition, travel} from './travel';

export type Carry =
  | {readonly type: 'column'; readonly held: string}
  | {readonly type: 'row'; readonly held: string};

type Flight = {
  readonly survey: Survey;
  readonly stoodAt: number;
  readonly origin: Drift;
  readonly drift: Drift;
};

export type Drag =
  | Flight & {readonly type: 'column'; readonly held: string; readonly orderInHand: readonly string[]}
  | Flight & {readonly type: 'row'; readonly held: string};

export type ColumnDrag = Extract<Drag, {type: 'column'}>;
export type RowDrag = Extract<Drag, {type: 'row'}>;

export type CurrentDrag = {
  readonly drag?: Drag;
};

const columnsSurveyed = ({columnWidths}: Survey): readonly string[] => Object.keys(columnWidths);

const rowsSurveyed = ({rowHeights}: Survey): readonly string[] => Object.keys(rowHeights);

const flying = (grab: Grab): Flight => ({
  survey: grab.survey, stoodAt: grab.stoodAt, origin: grab.at, drift: travel.still
});

const columnDragOf = (held: string, grab: Grab): ColumnDrag =>
  ({type: 'column', held, ...flying(grab), orderInHand: columnsSurveyed(grab.survey)});

const rowDragOf = (held: string, grab: Grab): RowDrag => ({type: 'row', held, ...flying(grab)});

const fromGrab = (carry: Carry, grab: Grab): Drag => unions.caseOf(carry, {
  column: ({held}): Drag => columnDragOf(held, grab),
  row: ({held}): Drag => rowDragOf(held, grab)
});

const drift = <State extends CurrentDrag>(state: State, position: PointerPosition): State =>
  has(state.drag) ? {...state, drag: {...state.drag, drift: travel.drifted(position, state.drag.origin)}} : state;

const orderAtLift = (drag: Drag): readonly string[] => unions.caseOf(drag, {
  column: (lifted): readonly string[] => columnsSurveyed(lifted.survey),
  row: (lifted): readonly string[] => rowsSurveyed(lifted.survey)
});

type Destination = (orderInHand: readonly string[]) => number;

const anyHeld = (state: CurrentDrag): boolean => not(maybe(state.drag).isNothing);

const ofColumn = (state: CurrentDrag, name: string): Maybe<ColumnDrag> =>
  maybe(state.drag).mBind(drag => drag.type === 'column' && drag.held === name ? some(drag) : nothing());

const ofRow = (state: CurrentDrag, key: string): Maybe<RowDrag> =>
  maybe(state.drag).mBind(drag => drag.type === 'row' && drag.held === key ? some(drag) : nothing());

const carriedTo = (drag: ColumnDrag, to: Destination): ColumnDrag =>
  ({...drag, orderInHand: arrangements.movedTo(drag.orderInHand, drag.held, to(drag.orderInHand))});

const carried = <State extends CurrentDrag>(state: State, column: string, to: Destination): State =>
  ofColumn(state, column).map((drag): State => ({...state, drag: carriedTo(drag, to)})).orElse(state);

const placeInHand = (state: CurrentDrag, column: string): Maybe<number> =>
  ofColumn(state, column).map(drag => drag.orderInHand.indexOf(column));

const landing = (drag: ColumnDrag): Maybe<readonly string[]> =>
  arrangements.reordered(orderAtLift(drag), drag.orderInHand) ? some(drag.orderInHand) : nothing();

const rowLanding = (drag: RowDrag, standing: readonly string[]): Maybe<readonly string[]> =>
  arrangements.reordered(orderAtLift(drag), standing) ? some(standing) : nothing();

const givenUnderHand = (state: CurrentDrag, order: readonly string[]): boolean =>
  maybe(state.drag).mBind(({held}) => ofColumn(state, held))
    .map(drag => arrangements.reordered(drag.orderInHand, order))
    .orElse(false);

const ground = <State extends CurrentDrag>(state: State): State => ({...state, drag: undefined});

const seatOffset = (
  state: CurrentDrag,
  order: readonly string[],
  standing: readonly string[]
): Maybe<Drift> =>
  maybe(state.drag).map(drag => unions.caseOf(drag, {
    column: ({held, stoodAt, survey: surveyed}): Drift =>
      ({x: stoodAt - survey.columnLeft(order, surveyed)(held), y: 0}),
    row: ({held, stoodAt, survey: surveyed}): Drift =>
      ({x: 0, y: stoodAt - survey.rowTop(standing, surveyed)(held)})
  }));

const carriedOffset = (state: CurrentDrag, order: readonly string[], standing: readonly string[]): CellOffset =>
  ({
    seat: seatOffset(state, order, standing).orElse(travel.still),
    drift: maybe(state.drag).map(drag => drag.drift).orElse(travel.still)
  });

export const drags = {
  fromGrab,
  drift,
  orderAtLift,
  anyHeld,
  ofColumn,
  ofRow,
  placeInHand,
  carried,
  landing,
  rowLanding,
  givenUnderHand,
  ground,
  carriedOffset
};
