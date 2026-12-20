import {Result} from '@ryandur/sand';

type Joined = {readonly type: 'joined'; readonly last: Result.Async<void, never>};
type ToldToRest = {readonly type: 'toldToRest'};
type Rested = {readonly type: 'rested'};

export type LineChange = Joined | ToldToRest | Rested;

export const lineChange = {
  joined: (last: Result.Async<void, never>): Joined => ({type: 'joined', last}),
  toldToRest: (): ToldToRest => ({type: 'toldToRest'}),
  rested: (): Rested => ({type: 'rested'})
};
