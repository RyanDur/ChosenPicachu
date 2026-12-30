import {actions} from '@components/store';
import {Standing} from './gameLines';
import {Opponents} from '../opponents';

type Opened = {readonly type: 'opened'; readonly opponents: Opponents};
type Stood = {readonly type: 'stood'; readonly standing: Standing};

export type FollowedGameChange = Opened | Stood;

const change = actions.creatorsOf<FollowedGameChange>();

export const followedGameChange = {
  opened: change('opened'),
  stood: change('stood')
};
