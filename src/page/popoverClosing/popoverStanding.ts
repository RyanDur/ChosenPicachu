import {Maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type PopoverStanding =
  | {readonly type: 'closed'}
  | {readonly type: 'foundOpen'; readonly element: HTMLElement}
  | {readonly type: 'open'; readonly element: HTMLElement}
  | {readonly type: 'leaving'; readonly element: HTMLElement};

type PopoverChange =
  | {readonly type: 'found'; readonly element: HTMLElement}
  | {readonly type: 'opened'; readonly element: HTMLElement}
  | {readonly type: 'sentAway'; readonly element: HTMLElement}
  | {readonly type: 'closed'};

const initial: PopoverStanding = {type: 'closed'};

const reduce = reducers.from<PopoverStanding, PopoverChange>({
  found: (_, {element}): PopoverStanding => ({type: 'foundOpen', element}),
  opened: (_, {element}): PopoverStanding => ({type: 'open', element}),
  sentAway: (_, {element}): PopoverStanding => ({type: 'leaving', element}),
  closed: (): PopoverStanding => initial
});

const change = actions.creatorsOf<PopoverChange>();

export const popoverStanding = {
  initial,
  reduce,
  found: change('found'),
  opened: change('opened'),
  sentAway: change('sentAway'),
  closed: change('closed'),
  elementFoundOpen: (popover: PopoverStanding): Maybe<HTMLElement> =>
    unions.someCaseOf(popover, {foundOpen: ({element}): HTMLElement => element}),
  elementOpen: (popover: PopoverStanding): Maybe<HTMLElement> =>
    unions.someCaseOf(popover, {open: ({element}): HTMLElement => element}),
  elementLeaving: (popover: PopoverStanding): Maybe<HTMLElement> =>
    unions.someCaseOf(popover, {leaving: ({element}): HTMLElement => element}),
  isLeaving: (popover: PopoverStanding): boolean =>
    unions.someCaseOf(popover, {leaving: (): boolean => true}).orElse(false)
};
