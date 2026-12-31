import {asyncFailure, asyncSuccess, has, maybe, Maybe, nothing, Result, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {StorageRefusal} from '@transport';
import type {LichessBrowser} from '../lichessBrowser';
import type {RequestTimeouts} from '../requestQueue';
import {account, AccountFailure, SignIn} from './account';
import type {HeldSignIn, SignInState} from './heldSignIn';
import {keptSignIn} from './keptSignIn';
import {DepartureFailure, roundTrip, TripAnswer} from './roundTrip';

type SignInRefusal = 'signedOutMeanwhile';

type ApprovalRefusal = SignInRefusal | 'anotherPlayer';

export type ApprovalFailure = AccountFailure | 'declined' | ApprovalRefusal | StorageRefusal;

export type SignInFailure = Exclude<ApprovalFailure, 'anotherPlayer'>;

export type TripFailure =
  | {readonly type: 'signIn'; readonly why: SignInFailure}
  | {readonly type: 'approval'; readonly why: ApprovalFailure}
  | {readonly type: 'notFromThisTab'; readonly why: ApprovalFailure};

type TripOutcome = {
  readonly from?: string;
  readonly signIn: Result.Async<SignIn, TripFailure>;
};

export type SignInReturn = {
  readonly leaves: (trip: {readonly from: string; readonly keep: boolean}) => Result.Async<string, DepartureFailure>;
  readonly comesBack: (search: string) => Maybe<TripOutcome>;
};

type SignInReturnNeeds = {
  readonly held: Pick<
    HeldSignIn, 'state' | 'readsAgain' | 'hasAnswered' | 'answers' | 'startsAnswering' | 'settles'
  >;
  readonly browser: LichessBrowser;
  readonly now: () => number;
  readonly timeouts: RequestTimeouts;
  readonly lichess: string;
  readonly returnTo: string;
};

const signInRefusal = (signInState: SignInState): Maybe<SignInRefusal> => unions.someCaseOf(signInState, {
  signedOut: (): SignInRefusal => 'signedOutMeanwhile',
  justSignedOut: (): SignInRefusal => 'signedOutMeanwhile'
});

const approvalRefusal = (signInState: SignInState, {name}: SignIn): Maybe<ApprovalRefusal> =>
  unions.caseOf(signInState, {
    signingIn: (): Maybe<ApprovalRefusal> => nothing(),
    signedIn: ({who}): Maybe<ApprovalRefusal> => who.name === name ? nothing() : some<ApprovalRefusal>('anotherPlayer'),
    signedOut: (): Maybe<ApprovalRefusal> => some<ApprovalRefusal>('signedOutMeanwhile'),
    justSignedOut: (): Maybe<ApprovalRefusal> => some<ApprovalRefusal>('signedOutMeanwhile')
  });

export const signInReturn = ({held, browser, now, timeouts, lichess, returnTo}: SignInReturnNeeds): SignInReturn => {
  const givesBack = <Why>(signIn: SignIn, why: Why): Result.Async<SignIn, Why> => {
    account.signOut({lichess, timeouts}, [signIn.token]);
    return asyncFailure<Why, SignIn>(why);
  };

  const keeps = (signIn: SignIn, keep: boolean): Result.Async<SignIn, SignInFailure> => {
    const replaced = keptSignIn.tokensIn(browser);
    return keptSignIn.writeTo(browser, signIn, keep).either(
      () => {
        account.signOut({lichess, timeouts}, replaced);
        return asyncSuccess<SignIn, SignInFailure>(signIn);
      },
      why => givesBack<SignInFailure>(signIn, why)
    );
  };

  const signInFailureFrom = (why: AccountFailure): SignInFailure => {
    held.readsAgain();
    if (has(keptSignIn.tokensIn(browser))) return why;
    return signInRefusal(held.state()).map((refusal): SignInFailure => refusal).orElse(why);
  };

  const answered = <Refusal extends ApprovalRefusal>(
    answer: TripAnswer, refusalOf: (signInState: SignInState, signIn: SignIn) => Maybe<Refusal>
  ): Result.Async<SignIn, Refusal | SignInFailure> => unions.caseOf(answer, {
    approved: ({code, secret, keep, permissions}): Result.Async<SignIn, Refusal | SignInFailure> => {
      held.startsAnswering(answer.wasSignedIn);
      return account.signIn({lichess, timeouts, code, secret, returnTo, permissions, now: now()})
        .or(why => asyncFailure<Refusal | SignInFailure, SignIn>(signInFailureFrom(why)))
        .mBind((signIn): Result.Async<SignIn, Refusal | SignInFailure> => {
          held.readsAgain();
          return refusalOf(held.state(), signIn).either(
            why => givesBack<Refusal | SignInFailure>(signIn, why), () => keeps(signIn, keep)
          );
        })
        .onComplete(held.settles);
    },
    declined: ({type}): Result.Async<SignIn, Refusal | SignInFailure> => asyncFailure(type),
    refused: ({type}): Result.Async<SignIn, Refusal | SignInFailure> => asyncFailure(type)
  });

  return {
    leaves: trip => keptSignIn.hasRoomIn(browser, trip.keep).either(
      () => roundTrip.leavingFrom(browser, {
        ...trip, lichess, returnTo,
        player: unions.someCaseOf(held.state(), {signedIn: ({who}): string => who.name})
      }),
      why => asyncFailure<DepartureFailure, string>(why)
    ),
    comesBack: search => maybe(held.hasAnswered(search) ? undefined : search)
      .mBind(newSearch => roundTrip.answerIn(browser, newSearch))
      .map(answer => {
        held.answers(search);
        const fromThisTab = maybe(answer.from).map((): boolean => true).orElse(false);
        const signIn = answer.wasSignedIn
          ? answered(answer, approvalRefusal).or(why => asyncFailure<TripFailure, SignIn>(
            fromThisTab ? {type: 'approval', why} : {type: 'notFromThisTab', why}))
          : answered(answer, signInRefusal).or(why => asyncFailure<TripFailure, SignIn>(
            fromThisTab ? {type: 'signIn', why} : {type: 'notFromThisTab', why}));
        return {from: answer.from, signIn};
      })
  };
};
