import {actions, reducers} from '@components/store';

type SettingsFieldsChange =
  | {readonly type: 'opened'}
  | {readonly type: 'leftBehind'};

const drawnAgain = (drawn: number): number => drawn + 1;

const reduce = reducers.from<number, SettingsFieldsChange>({opened: drawnAgain, leftBehind: drawnAgain});

const change = actions.creatorsOf<SettingsFieldsChange>();

const opened = change('opened');
const leftBehind = change('leftBehind');

export const settingsFields = {initial: 0, reduce, opened, leftBehind};
