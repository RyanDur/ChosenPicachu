import {useReducer} from 'react';
import {maybe} from '@ryandur/sand';
import {ChartKind} from '../chartKinds';
import {desk, useDesk} from '../desk';
import {useDeskReport} from '../deskReport';
import {HandOffCause, nextFocus} from './nextFocus';

// for a key pressed after a mouse press, Firefox draws no focus ring unless it is asked to
const focusOptions: Record<HandOffCause, FocusOptions> = {key: {focusVisible: true}, press: {}};

export const useDeskChanges = () => {
  const {seats, absentKinds, add, remove, reorder} = useDesk();
  const {reported} = useDeskReport();
  const [{handOff}, dispatch] = useReducer(nextFocus.reduce, nextFocus.initial);

  const added = (kind: ChartKind): void => {
    if (absentKinds.length === 1) dispatch(nextFocus.handedOn({handOff: {kind, cause: 'press'}}));
    add(kind);
    reported({type: 'added', kind}, desk.added(kind, seats));
  };

  const removedBy = (cause: HandOffCause) => (at: number): void => {
    desk.atAfterRemoval(at, seats.length)
      .map(next => dispatch(nextFocus.handedOn({handOff: {kind: seats[next].kind, cause}})));
    remove(at);
    reported({type: 'removed', kind: seats[at].kind}, desk.without(at, seats));
  };

  const toldMoved = (from: number, to: number): void =>
    reported({type: 'moved', kind: seats[from].kind, landedAt: to, outOf: seats.length}, desk.seated(from, to, seats));

  const placed = (from: number, to: number): void => reorder(from, to, {replace: true});

  const movedByKey = (from: number, to: number): void => {
    reorder(from, to);
    toldMoved(from, to);
  };

  const takesFocus = (cause: HandOffCause) => (doorway: HTMLAnchorElement | null): void => {
    maybe(doorway).map(drawn => {
      drawn.focus(focusOptions[cause]);
      dispatch(nextFocus.given());
    });
  };

  const focusRefFor = (kind: ChartKind) => handOff?.kind === kind ? takesFocus(handOff.cause) : undefined;

  return {added, removedBy, carried: toldMoved, placed, movedByKey, focusRefFor};
};
