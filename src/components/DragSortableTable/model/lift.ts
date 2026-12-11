import {maybe} from '@ryandur/sand';
import {Survey, survey} from './survey';
import {Drift} from './travel';

export type Flight = {
  x: number;
  y: number;
  width: number;
};

const grounded: Flight = {x: 0, y: 0, width: 0};

export type Grab = {
  survey: Survey;
  box: Flight;
  at: Drift;
  orderAtGrab: readonly string[];
};

type GrabEvent = {
  clientX: number;
  clientY: number;
  pointerId: number;
  currentTarget: EventTarget | null;
  preventDefault: () => void;
};

const claim = (event: GrabEvent, pressed: HTMLElement): void => {
  event.preventDefault();
  pressed.focus({preventScroll: true, focusVisible: false});
  pressed.setPointerCapture(event.pointerId);
};

const column = (
  held: string,
  order: () => readonly string[],
  standing: () => readonly string[],
  grabbed: (grab: Grab) => void
) => (event: GrabEvent): void => {
  const columns = order();
  if (survey.anchored(columns.indexOf(held), columns.length)) {
    return;
  }
  const th = event.currentTarget;
  if (th instanceof HTMLElement) {
    claim(event, th);
    const box = th.getBoundingClientRect();
    maybe(th.closest('table')).map(table =>
      grabbed({
        survey: survey.of(table, columns, standing()),
        box: {x: box.x, y: box.y, width: box.width},
        at: {x: event.clientX, y: event.clientY},
        orderAtGrab: columns
      }));
  }
};

const row = (
  order: () => readonly string[],
  standing: () => readonly string[],
  grabbed: (grab: Grab) => void
) => (event: GrabEvent): void => {
  const grip = event.currentTarget;
  if (grip instanceof HTMLElement) {
    claim(event, grip);
    const box = maybe(grip.closest('tr'))
      .map(row => row.getBoundingClientRect())
      .map(({x, y, width}) => ({x, y, width}))
      .orElse(grounded);
    const columns = order();
    maybe(grip.closest('table')).map(table =>
      grabbed({
        survey: survey.of(table, columns, standing()),
        box,
        at: {x: event.clientX, y: event.clientY},
        orderAtGrab: columns
      }));
  }
};

export const lifting = {
  column,
  row
};
