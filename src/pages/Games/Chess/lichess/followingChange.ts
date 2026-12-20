import {Standing} from './gameLines';
import {Opponents} from './opponents';

type LineHeard = {readonly type: 'lineHeard'};
type Opened = {readonly type: 'opened'; readonly opponents: Opponents};
type Stood = {readonly type: 'stood'; readonly standing: Standing};
type Finished = {readonly type: 'finished'};
type Dropped = {readonly type: 'dropped'};
type LetGo = {readonly type: 'letGo'};

export type FollowingChange = LineHeard | Opened | Stood | Finished | Dropped | LetGo;

export const followingChange = {
  lineHeard: (): LineHeard => ({type: 'lineHeard'}),
  opened: (opponents: Opponents): Opened => ({type: 'opened', opponents}),
  stood: (standing: Standing): Stood => ({type: 'stood', standing}),
  finished: (): Finished => ({type: 'finished'}),
  dropped: (): Dropped => ({type: 'dropped'}),
  letGo: (): LetGo => ({type: 'letGo'})
};
