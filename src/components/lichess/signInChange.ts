import {actions} from '@components/store';
import {Maybe} from '@ryandur/sand';
import {KeptSignIn} from './signIn';

type Answered = {readonly type: 'answered'; readonly search: string};
type SignInStarted = {readonly type: 'signInStarted'};
type ApprovalStarted = {readonly type: 'approvalStarted'};
type Settled = {readonly type: 'settled'; readonly signIn: Maybe<KeptSignIn>};
type SignedOut = {readonly type: 'signedOut'};
type Reread = {readonly type: 'reread'; readonly signIn: Maybe<KeptSignIn>};
type SignInEnded = {readonly type: 'signInEnded'; readonly signIn: Maybe<KeptSignIn>; readonly refusedToken: string};

export type SignInChange = Answered | SignInStarted | ApprovalStarted | Settled | SignedOut | Reread | SignInEnded;

const change = actions.creatorsOf<SignInChange>();

export const signInChange = {
  answered: change('answered'),
  signInStarted: change('signInStarted'),
  approvalStarted: change('approvalStarted'),
  settled: change('settled'),
  signedOut: change('signedOut'),
  reread: change('reread'),
  signInEnded: change('signInEnded')
};
