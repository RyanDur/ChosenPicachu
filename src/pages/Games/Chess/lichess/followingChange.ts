import {Opponents} from './gameLines';

type LineHeard = {readonly type: 'lineHeard'};
type Opened = {readonly type: 'opened'; readonly opponents: Opponents};
type Finished = {readonly type: 'finished'};
type Dropped = {readonly type: 'dropped'};
type LetGo = {readonly type: 'letGo'};

export type FollowingChange = LineHeard | Opened | Finished | Dropped | LetGo;

export const followingChange = {
  lineHeard: (): LineHeard => ({type: 'lineHeard'}),
  opened: (opponents: Opponents): Opened => ({type: 'opened', opponents}),
  finished: (): Finished => ({type: 'finished'}),
  dropped: (): Dropped => ({type: 'dropped'}),
  letGo: (): LetGo => ({type: 'letGo'})
};
