import {DOMAttributes} from 'react';
import {Maybe} from '@ryandur/sand';
import {survey} from './survey';

export type Drift = {
  readonly x: number;
  readonly y: number;
};

export type PointerPosition = {
  readonly clientX: number;
  readonly clientY: number;
};

const still: Drift = {x: 0, y: 0};

const drifted = (position: PointerPosition, from: Drift): Drift =>
  ({x: position.clientX - from.x, y: position.clientY - from.y});

const eager = <Seat>(
  under: (x: number, y: number, held: Seat) => Maybe<Seat>,
  held: Seat,
  settle: (struck: Seat) => void
) => (position: PointerPosition): void => {
  under(position.clientX, position.clientY, held).mBind(struck => survey.struckAway(held, struck)).map(settle);
};

type MoveEvent = {
  buttons: number;
  pointerId: number;
  clientX: number;
  clientY: number;
  currentTarget: EventTarget | null;
};

const pointer = (
  moved: (position: PointerPosition) => void,
  drop: () => void
) => (event: MoveEvent): void => {
  if (event.buttons === 0) {
    drop();
    return;
  }
  const holder = event.currentTarget;
  if (holder instanceof Element) {
    holder.setPointerCapture(event.pointerId);
  }
  moved(event);
  if (holder instanceof Element) {
    queueMicrotask(() => holder.setPointerCapture(event.pointerId));
  }
};

type HeldHandlers = Pick<DOMAttributes<Element>, 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onLostPointerCapture'>;

const notHeld: HeldHandlers = {
  onPointerMove: undefined,
  onPointerUp: undefined,
  onPointerCancel: undefined,
  onLostPointerCapture: undefined
};

const whileHeld = <Drag>(
  drag: Maybe<Drag>,
  moved: (held: Drag) => (position: PointerPosition) => void,
  release: () => void
): HeldHandlers => drag.map((held): HeldHandlers => ({
  onPointerMove: pointer(moved(held), release),
  onPointerUp: release,
  onPointerCancel: release,
  onLostPointerCapture: pointer(moved(held), release)
})).orElse(notHeld);

export const travel = {
  still,
  drifted,
  eager,
  pointer,
  whileHeld
};
