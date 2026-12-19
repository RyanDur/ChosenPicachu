import {asyncFailure, asyncSuccess, maybe, Maybe, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import type {Page} from '@page';
import {account, NotSignedIn, SignedIn} from './account';
import {KeptSignIn, keptSignIn} from './keptSignIn';
import {Back, roundTrip} from './roundTrip';
import {SeatChange, seatChange} from './seatChange';

type Seat = {
  readonly signedIn: Maybe<KeptSignIn>;
  readonly signingIn: boolean;
  readonly justSignedOut: boolean;
  readonly answered?: string;
};

export type WhySignedOut = NotSignedIn | 'declined';

type Lichess = {readonly lichess: string; readonly returnTo: string};

type Arrived = {readonly from?: string; readonly signedIn: Result.Async<SignedIn, WhySignedOut>};

export type PlayerSignIn = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Seat;
  readonly leaves: (trip: Lichess & {readonly from: string; readonly keep: boolean}) => Result.Async<string, 'blocked'>;
  readonly comesBack: (search: string, lichess: Lichess) => Maybe<Arrived>;
  readonly signsOut: (lichess: string) => void;
  readonly signsOutToLeave: (lichess: string) => Result.Async<void, never>;
};

export const playerSignIn = (page: Page): PlayerSignIn => {
  const read = (): Maybe<KeptSignIn> => keptSignIn.readFrom(page, Date.now());
  const seat = store<Seat, SeatChange>({slice: {
    initial: {signedIn: read(), signingIn: false, justSignedOut: false},
    reduce: (held, change) => unions.caseOf(change, 'type', {
      answered: ({search}): Seat => ({...held, answered: search}),
      asking: (): Seat => ({...held, signingIn: true}),
      settled: ({signedIn}): Seat => ({...held, signingIn: false, justSignedOut: false, signedIn}),
      signedOut: ({signedIn}): Seat => ({...held, justSignedOut: true, signedIn}),
      reread: ({signedIn}): Seat => ({...held, signedIn})
    })
  }});
  const readAgain = (): void => seat.dispatch(seatChange.reread(read()));

  const keeps = (lichess: string, signedIn: SignedIn, keep: boolean): Result.Async<SignedIn, WhySignedOut> => {
    const replaced = keptSignIn.tokensIn(page);
    return keptSignIn.writeTo(page, signedIn, keep).either(
      () => {
        account.signOut(lichess, replaced);
        return asyncSuccess<SignedIn, WhySignedOut>(signedIn);
      },
      () => {
        account.signOut(lichess, [...replaced, signedIn.token]);
        return asyncFailure<WhySignedOut, SignedIn>('refused');
      }
    );
  };

  const answered = (back: Back, {lichess, returnTo}: Lichess): Result.Async<SignedIn, WhySignedOut> =>
    unions.caseOf(back, 'type', {
      approved: ({code, secret, keep}): Result.Async<SignedIn, WhySignedOut> => {
        seat.dispatch(seatChange.asking());
        return account.signIn({lichess, code, secret, returnTo, now: Date.now()})
          .mBind(signedIn => keeps(lichess, signedIn, keep))
          .onComplete(() => seat.dispatch(seatChange.settled(read())));
      },
      declined: ({type}): Result.Async<SignedIn, WhySignedOut> => asyncFailure(type),
      refused: ({type}): Result.Async<SignedIn, WhySignedOut> => asyncFailure(type)
    });

  const tokensForgotten = (): readonly string[] => {
    const tokens = keptSignIn.tokensIn(page);
    keptSignIn.forgetIn(page);
    seat.dispatch(seatChange.signedOut(read()));
    return tokens;
  };

  return {
    subscribe: changed => {
      const stopHearing = seat.subscribe(() => changed());
      page.addEventListener('storage', readAgain);
      return () => {
        page.removeEventListener('storage', readAgain);
        stopHearing();
      };
    },
    now: () => seat.state,
    leaves: trip => roundTrip.leavingFrom(page, trip),
    comesBack: (search, lichess) => maybe(search === seat.state.answered ? undefined : search)
      .mBind(answer => roundTrip.backTo(page, answer))
      .map(back => {
        seat.dispatch(seatChange.answered(search));
        return {from: back.from, signedIn: answered(back, lichess)};
      }),
    signsOut: lichess => {
      account.signOut(lichess, tokensForgotten());
    },
    signsOutToLeave: lichess => account.signOutToLeave(lichess, tokensForgotten())
  };
};
