import {actions, reducers} from '@components/store';

type Approach =
  | {readonly type: 'away'}
  | {readonly type: 'mouseResting'}
  | {readonly type: 'focusedOrPressed'};

type ApproachChange =
  | {readonly type: 'mouseEntered'}
  | {readonly type: 'focusOrPressArrived'}
  | {readonly type: 'mouseExited'}
  | {readonly type: 'popoverToggled'};

const initial: Approach = {type: 'away'};

const change = actions.creatorsOf<ApproachChange>();

export const approach = {
  initial,
  // a press outside an open auto popover closes it before the click is heard, so each approach is a new value
  reduce: reducers.from<Approach, ApproachChange>({
    mouseEntered: (): Approach => ({type: 'mouseResting'}),
    focusOrPressArrived: (): Approach => ({type: 'focusedOrPressed'}),
    mouseExited: (): Approach => initial,
    popoverToggled: (): Approach => initial
  }),
  mouseEntered: change('mouseEntered'),
  focusOrPressArrived: change('focusOrPressArrived'),
  mouseExited: change('mouseExited'),
  popoverToggled: change('popoverToggled')
};
