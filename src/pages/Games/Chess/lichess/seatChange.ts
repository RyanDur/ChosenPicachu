import {Maybe} from '@ryandur/sand';
import {KeptSignIn} from './keptSignIn';

type Answered = {readonly type: 'answered'; readonly search: string};
type Asking = {readonly type: 'asking'};
type Approving = {readonly type: 'approving'};
type Settled = {readonly type: 'settled'; readonly signedIn: Maybe<KeptSignIn>};
type SignedOut = {readonly type: 'signedOut'};
type Reread = {readonly type: 'reread'; readonly signedIn: Maybe<KeptSignIn>};
type SignInEnded = {readonly type: 'signInEnded'; readonly signedIn: Maybe<KeptSignIn>; readonly refusedToken: string};

export type SeatChange = Answered | Asking | Approving | Settled | SignedOut | Reread | SignInEnded;

export const seatChange = {
  answered: (search: string): Answered => ({type: 'answered', search}),
  asking: (): Asking => ({type: 'asking'}),
  approving: (): Approving => ({type: 'approving'}),
  settled: (signedIn: Maybe<KeptSignIn>): Settled => ({type: 'settled', signedIn}),
  signedOut: (): SignedOut => ({type: 'signedOut'}),
  reread: (signedIn: Maybe<KeptSignIn>): Reread => ({type: 'reread', signedIn}),
  signInEnded: (signedIn: Maybe<KeptSignIn>, refusedToken: string): SignInEnded =>
    ({type: 'signInEnded', signedIn, refusedToken})
};
