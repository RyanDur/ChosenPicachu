import {actions} from '@components/store';
import {Maybe} from '@ryandur/sand';
import {KeptSignIn} from './keptSignIn';

type Answered = {readonly type: 'answered'; readonly search: string};
type SignInStarted = {readonly type: 'signInStarted'};
type ApprovalStarted = {readonly type: 'approvalStarted'};
type Settled = {readonly type: 'settled'; readonly signedIn: Maybe<KeptSignIn>};
type SignedOut = {readonly type: 'signedOut'};
type Reread = {readonly type: 'reread'; readonly signedIn: Maybe<KeptSignIn>};
type SignInEnded = {readonly type: 'signInEnded'; readonly signedIn: Maybe<KeptSignIn>; readonly refusedToken: string};

export type SeatChange = Answered | SignInStarted | ApprovalStarted | Settled | SignedOut | Reread | SignInEnded;

const change = actions.creatorsOf<SeatChange>();

export const seatChange = {
  answered: change('answered'),
  signInStarted: change('signInStarted'),
  approvalStarted: change('approvalStarted'),
  settled: change('settled'),
  signedOut: change('signedOut'),
  reread: change('reread'),
  signInEnded: change('signInEnded')
};
