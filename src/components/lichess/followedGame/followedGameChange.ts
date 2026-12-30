import {actions} from '@components/store';
import {Standing} from './gameLines';
import {Pairing} from '../pairing';

type Opened = {readonly type: 'opened'; readonly pairing: Pairing};
type Stood = {readonly type: 'stood'; readonly standing: Standing};

export type FollowedGameChange = Opened | Stood;

const change = actions.creatorsOf<FollowedGameChange>();

export const followedGameChange = {
  opened: change('opened'),
  stood: change('stood')
};
