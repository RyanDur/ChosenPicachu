import {Standing} from './gameLines';
import {Opponents} from './opponents';

type Opened = {readonly type: 'opened'; readonly opponents: Opponents};
type Stood = {readonly type: 'stood'; readonly standing: Standing};

export type FollowingChange = Opened | Stood;

export const followingChange = {
  opened: (opponents: Opponents): Opened => ({type: 'opened', opponents}),
  stood: (standing: Standing): Stood => ({type: 'stood', standing})
};
