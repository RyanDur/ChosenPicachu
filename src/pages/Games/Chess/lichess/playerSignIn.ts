import {asyncFailure, asyncSuccess, maybe, Maybe, Result} from '@ryandur/sand';
import {store} from '@components/store';
import {unions} from '@components/unions';
import type {Page} from '@page';
import {account, NotSignedIn, SignedIn} from './account';
import {keptSignIn} from './keptSignIn';
import {Back, roundTrip} from './roundTrip';
import {SeatChange, seatChange} from './seatChange';

type Seat = {readonly signedIn: Maybe<SignedIn>; readonly signingIn: boolean; readonly answered?: string};

export type WhySignedOut = NotSignedIn | 'declined';

type Lichess = {readonly lichess: string; readonly returnTo: string};

type Arrived = {readonly from?: string; readonly signedIn: Result.Async<SignedIn, WhySignedOut>};

export type PlayerSignIn = {
  readonly subscribe: (changed: () => void) => () => void;
  readonly now: () => Seat;
  readonly leaves: (trip: Lichess & {readonly from: string; readonly keep: boolean}) => Result.Async<string, 'blocked'>;
  readonly comesBack: (search: string, lichess: Lichess) => Maybe<Arrived>;
};

export const playerSignIn = (page: Page): PlayerSignIn => {
  const read = (): Maybe<SignedIn> => keptSignIn.readFrom(page, Date.now());
  const seat = store<Seat, SeatChange>({slice: {
    initial: {signedIn: read(), signingIn: false},
    reduce: (held, change) => unions.caseOf(change, 'type', {
      answered: ({search}): Seat => ({...held, answered: search}),
      asking: (): Seat => ({...held, signingIn: true}),
      settled: (): Seat => ({...held, signingIn: false, signedIn: read()}),
      reread: (): Seat => ({...held, signedIn: read()})
    })
  }});
  const readAgain = (): void => seat.dispatch(seatChange.reread());

  const answered = (back: Back, {lichess, returnTo}: Lichess): Result.Async<SignedIn, WhySignedOut> => {
    if (back.type !== 'approved') return asyncFailure(back.type);
    const {code, secret, keep} = back;
    seat.dispatch(seatChange.asking());
    return account.signIn({lichess, code, secret, returnTo, now: Date.now()})
      .mBind(signedIn => keptSignIn.writeTo(page, signedIn, keep).either(
        () => asyncSuccess<SignedIn, WhySignedOut>(signedIn),
        () => asyncFailure<WhySignedOut, SignedIn>('refused')
      ))
      .onComplete(() => seat.dispatch(seatChange.settled()));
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
      })
  };
};
