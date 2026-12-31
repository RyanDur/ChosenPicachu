import {maybe, not} from '@ryandur/sand';
import {
  arrangements, Carry, Drag, drags, Grab, PointerPosition, survey, tableActions, travel
} from '@components/DragSortableTable/model';
import {unions} from '@components/unions';
import {MountedTable, tableEvents} from '../tableBehavior';
import {columnMoves} from './columnMoves';
import {rowMoves} from './rowMoves';

const lift = ({store}: MountedTable, carry: Carry, grab: Grab): void =>
  store.dispatch(tableActions.lifted({carry, grab}));

const move = (mounted: MountedTable, position: PointerPosition): void => {
  const {store, order, standing} = mounted;
  store.dispatch(tableActions.drifted(position));
  maybe(store.state.drag).map(drag => unions.caseOf(drag, {
    column: ({held, survey: surveyed}): void => travel.eager(survey.columnUnder(order(), surveyed), held,
      neighbor => columnMoves.beside(mounted, held, neighbor, surveyed.columnWidths))(position),
    row: ({held, survey: surveyed}): void => travel.eager(survey.rowUnder(standing(), surveyed), held,
      neighbor => rowMoves.beside(mounted, held, neighbor, surveyed.rowHeights))(position)
  }));
};

const tellLanding = ({order, standing, table}: MountedTable, drag: Drag): void => unions.caseOf(drag, {
  column: (carried): void => {
    if (arrangements.reordered(drags.orderAtLift(carried), order())) {
      tableEvents.tell(table, 'column-landed', {column: carried.held, order: order()});
    }
  },
  row: (carried): void => drags.rowLanding(carried, standing()).either(
    landing => tableEvents.tell(table, 'row-landed', {row: carried.held, standing: landing}),
    () => tableEvents.tell(table, 'row-carried-home', {row: carried.held, standing: standing()})
  )
});

const drop = (mounted: MountedTable): void => {
  const {store, order, standing} = mounted;
  maybe(store.state.drag).map(drag => {
    const from = drags.carriedOffset(store.state, order(), standing());
    const arranged = unions.caseOf(drag, {
      column: (): readonly string[] => order(),
      row: (): readonly string[] => standing()
    });
    store.dispatch(tableActions.dropped({carry: drag, from, landing: {name: drag.held, order: arranged}}));
    tellLanding(mounted, drag);
  });
};

const follow = (holder: HTMLElement, mounted: MountedTable): void => {
  const isHeld = (): boolean => not(maybe(mounted.store.state.drag).isNothing);
  (['pointermove', 'lostpointercapture'] as const).forEach(traveling => holder.addEventListener(traveling, event =>
    isHeld() ? travel.pointer(position => move(mounted, position), () => drop(mounted))(event) : undefined));
  (['pointerup', 'pointercancel'] as const).forEach(ending => holder.addEventListener(ending, () => drop(mounted)));
};

export const carry = {lift, follow};
