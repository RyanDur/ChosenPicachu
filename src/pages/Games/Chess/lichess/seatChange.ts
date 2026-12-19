import {Maybe} from '@ryandur/sand';
import {KeptSignIn} from './keptSignIn';

type Answered = {readonly type: 'answered'; readonly search: string};
type Asking = {readonly type: 'asking'};
type Settled = {readonly type: 'settled'; readonly signedIn: Maybe<KeptSignIn>};
type SignedOut = {readonly type: 'signedOut'; readonly signedIn: Maybe<KeptSignIn>};
type Reread = {readonly type: 'reread'; readonly signedIn: Maybe<KeptSignIn>};

export type SeatChange = Answered | Asking | Settled | SignedOut | Reread;

export const seatChange = {
  answered: (search: string): Answered => ({type: 'answered', search}),
  asking: (): Asking => ({type: 'asking'}),
  settled: (signedIn: Maybe<KeptSignIn>): Settled => ({type: 'settled', signedIn}),
  signedOut: (signedIn: Maybe<KeptSignIn>): SignedOut => ({type: 'signedOut', signedIn}),
  reread: (signedIn: Maybe<KeptSignIn>): Reread => ({type: 'reread', signedIn})
};
