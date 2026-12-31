import {actions} from '@components/store';
import {Maybe} from '@ryandur/sand';
import {KeptSignIn} from './keptSignIn';

type Answered = {readonly type: 'answered'; readonly search: string};
type Started = {readonly type: 'started'};
type ApprovalStarted = {readonly type: 'approvalStarted'};
type Settled = {readonly type: 'settled'; readonly signIn: Maybe<KeptSignIn>};
type SignedOut = {readonly type: 'signedOut'};
type KeptSignInChecked = {readonly type: 'keptSignInChecked'; readonly signIn: Maybe<KeptSignIn>};
type Ended = {readonly type: 'ended'; readonly signIn: Maybe<KeptSignIn>; readonly refusedToken: string};
type RanOut = {readonly type: 'ranOut'; readonly signIn: Maybe<KeptSignIn>; readonly token: string};

export type SignInChange =
  | Answered | Started | ApprovalStarted | Settled | SignedOut | KeptSignInChecked | Ended | RanOut;

const change = actions.creatorsOf<SignInChange>();

export const signInChange = {
  answered: change('answered'),
  started: change('started'),
  approvalStarted: change('approvalStarted'),
  settled: change('settled'),
  signedOut: change('signedOut'),
  keptSignInChecked: change('keptSignInChecked'),
  ended: change('ended'),
  ranOut: change('ranOut')
};
