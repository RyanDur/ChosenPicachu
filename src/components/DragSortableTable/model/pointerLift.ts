import {Survey, survey} from './survey';
import {Drift} from './travel';

export type Grab = {
  readonly survey: Survey;
  readonly stoodAt: number;
  readonly at: Drift;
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

const pointerIn = ({clientX, clientY}: GrabEvent): Drift => ({x: clientX, y: clientY});

const column = (
  held: string,
  order: () => readonly string[],
  surveyed: () => Survey,
  grabbed: (grab: Grab) => void
) => (event: GrabEvent): void => {
  const columns = order();
  if (survey.anchored(columns.indexOf(held), columns.length)) {
    return;
  }
  const th = event.currentTarget;
  if (th instanceof HTMLElement) {
    claim(event, th);
    grabbed({survey: surveyed(), stoodAt: th.getBoundingClientRect().left, at: pointerIn(event)});
  }
};

const row = (
  held: string,
  standing: () => readonly string[],
  surveyed: () => Survey,
  grabbed: (grab: Grab) => void
) => (event: GrabEvent): void => {
  const grip = event.currentTarget;
  if (grip instanceof HTMLElement) {
    claim(event, grip);
    const liftSurvey = surveyed();
    grabbed({survey: liftSurvey, stoodAt: survey.rowTop(standing(), liftSurvey)(held), at: pointerIn(event)});
  }
};

export const pointerLift = {
  column,
  row
};
