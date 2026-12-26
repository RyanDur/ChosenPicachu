import {actions, reducers} from '@components/store';

export type FormRedraws = {readonly locationKey: string; readonly moves: number; readonly backOrForward: number};

type Moved = {readonly type: 'moved'; readonly locationKey: string; readonly replaced: boolean};
type Went = {readonly type: 'went'};

export type FormRedrawsChange = Moved | Went;

const reduce = reducers.from<FormRedraws, FormRedrawsChange>({
  moved: (redraws, {locationKey, replaced}): FormRedraws => locationKey === redraws.locationKey ? redraws : {
    ...redraws, locationKey, moves: replaced ? redraws.moves : redraws.moves + 1
  },
  went: (redraws): FormRedraws => ({...redraws, backOrForward: redraws.backOrForward + 1})
});

const change = actions.creatorsOf<FormRedrawsChange>();

export const formRedraws = {
  startingAt: (locationKey: string): FormRedraws => ({locationKey, moves: 0, backOrForward: 0}),
  reduce,
  keyOf: ({moves, backOrForward}: FormRedraws): string => `${moves} moves, ${backOrForward} back or forward`,
  moved: change('moved'),
  went: change('went')
};
