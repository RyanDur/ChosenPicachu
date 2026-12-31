import {actions, reducers} from '@components/store';

type SettingsFieldsChange =
  | {readonly type: 'opened'}
  | {readonly type: 'sentAway'};

const drawnAgain = (drawn: number): number => drawn + 1;

const reduce = reducers.from<number, SettingsFieldsChange>({opened: drawnAgain, sentAway: drawnAgain});

const change = actions.creatorsOf<SettingsFieldsChange>();

const opened = change('opened');
const sentAway = change('sentAway');

export const settingsFields = {initial: 0, reduce, opened, sentAway};
