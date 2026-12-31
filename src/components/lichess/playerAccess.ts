import {asyncFailure, maybe, Maybe, not, Result} from '@ryandur/sand';
import {unions} from '@components/unions';
import type {LichessBrowser} from './lichessBrowser';
import type {HeldSignIn, KeptSignIn} from './signIn';
import {streamTab} from './streamTab';

type SignInLapse = 'signedOut' | 'signInEnded';

type PlayerAsk<T, Why> = (who: KeptSignIn) => Result.Async<T, Why | SignInLapse>;

type Subscription<News> = {
  readonly listens: (who: KeptSignIn, hears: (news: News) => void) => () => void;
  readonly isLast: (news: News) => boolean;
  readonly tell: (news: News) => void;
  readonly stopping: AbortSignal;
  readonly noMoreComes: () => void;
};

type QueuedSubscription<News> = Pick<Subscription<News>, 'listens' | 'isLast' | 'tell'> & {
  readonly turnOf: (who: KeptSignIn) => string;
  readonly inTab: (tab: 'this' | 'another') => void;
};

export type PlayerAccess = {
  readonly signedIn: () => Maybe<KeptSignIn>;
  readonly sends: <T, Why>(asks: PlayerAsk<T, Why>) => Result.Async<T, Why | SignInLapse>;
  readonly reads: <T, Why>(asks: PlayerAsk<T, Why>) => Result.Async<T, Why | SignInLapse>;
  readonly follows: <News extends {readonly type: string}>(subscription: QueuedSubscription<News>) => () => void;
  readonly whileSignedIn: (
    starts: (who: KeptSignIn, refused: () => void) => () => void
  ) => Maybe<() => void>;
};

type AccessNeeds = {
  readonly held: Pick<HeldSignIn, 'state' | 'refused' | 'onChange'>;
  readonly locks?: LichessBrowser['navigator']['locks'];
};

export const playerAccess = ({held, locks}: AccessNeeds): PlayerAccess => {
  const signedIn = (): Maybe<KeptSignIn> =>
    unions.someCaseOf(held.state(), {signedIn: ({who}): KeptSignIn => who});

  const signedInAgain = ({name, token}: KeptSignIn): Maybe<KeptSignIn> =>
    signedIn().mBind(who => maybe(who.name === name && who.token !== token ? who : undefined));

  const followsAs = <News extends {readonly type: string}>(who: KeptSignIn, subscription: Subscription<News>): void => {
    const {listens, isLast, tell, stopping, noMoreComes} = subscription;
    const hears = (news: News): void => {
      tell(news);
      if (isLast(news)) noMoreComes();
    };
    const stops = listens(who, news => {
      if (news.type !== 'signInEnded') return hears(news);
      held.refused(who.token);
      signedInAgain(who).either(again => followsAs(again, subscription), () => hears(news));
    });
    stopping.addEventListener('abort', stops);
  };

  const sends = <T, Why>(asksAs: PlayerAsk<T, Why>): Result.Async<T, Why | SignInLapse> => signedIn().either(
    who => asksAs(who).onFailure(why => {
      if (why === 'signInEnded') held.refused(who.token);
    }),
    () => asyncFailure<Why | SignInLapse, T>('signedOut')
  );

  return {
    signedIn,
    sends,
    reads: <T, Why>(asksAs: PlayerAsk<T, Why>) => {
      const readsAs = (who: KeptSignIn): Result.Async<T, Why | SignInLapse> => asksAs(who).or(why => {
        if (why !== 'signInEnded') return asyncFailure<Why | SignInLapse, T>(why);
        held.refused(who.token);
        return signedInAgain(who).map(readsAs).orElse(asyncFailure<Why | SignInLapse, T>(why));
      });
      return signedIn().either(readsAs, () => asyncFailure<Why | SignInLapse, T>('signedOut'));
    },
    follows: ({turnOf, inTab, ...subscription}) => signedIn()
      .map(who => streamTab.follows({locks, name: turnOf(who)}, {
        follow: noMoreComes => {
          const leaving = new AbortController();
          inTab('this');
          followsAs(who, {...subscription, stopping: leaving.signal, noMoreComes});
          return () => leaving.abort();
        },
        waits: () => inTab('another')
      }))
      .orElse(() => undefined),
    whileSignedIn: starts => signedIn().map(who => {
      const letsGo = starts(who, () => held.refused(who.token));
      const isStillSignedIn = (): boolean => signedIn().map(({name}) => name === who.name).orElse(false);
      const stopsHearing = held.onChange(() => {
        if (not(isStillSignedIn())) letsGo();
      });
      return () => {
        stopsHearing();
        letsGo();
      };
    })
  };
};
