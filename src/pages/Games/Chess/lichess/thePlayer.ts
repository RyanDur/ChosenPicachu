import {createContext, ReactNode} from 'react';
import {asyncFailure, Maybe, nothing, Result} from '@ryandur/sand';
import {WhyNotStarted, WhyNotTaken} from './computerGame';
import {GameNews} from './followedGame';
import {WhyNotListed} from './gamesMissingFor';
import {GamesListed} from './gamesOnLichess';
import {KeptSignIn} from './keptSignIn';
import {GameAsked, MoveMade, PlayersGame} from './playerSignIn';
import {WhyNotLeft} from './roundTrip';

type Who = Pick<KeptSignIn, 'name' | 'kept'>;

export type ThePlayer = {
  readonly signedInAs: () => Maybe<string>;
  readonly onSignedOut: (heard: () => void) => () => void;
  readonly whenSignedIn: (show: (who: Who) => ReactNode) => ReactNode;
  readonly whenSigningIn: (show: () => ReactNode) => ReactNode;
  readonly whenSignedOut: (show: (signedOut: {readonly justNow: boolean}) => ReactNode) => ReactNode;
  readonly leavesForLichess: (keep: boolean) => Result.Async<void, WhyNotLeft>;
  readonly startsComputerGame: (asked: GameAsked) => Result.Async<PlayersGame, WhyNotStarted>;
  readonly playsMove: (made: MoveMade) => Result.Async<void, WhyNotTaken>;
  readonly resignsGame: (id: string) => Result.Async<void, WhyNotTaken>;
  readonly followsComputerGame: (id: string, tell: (news: GameNews) => void) => () => void;
  readonly listsGames: (leaving: AbortSignal) => Result.Async<GamesListed, WhyNotListed>;
  readonly signsOut: () => void;
  readonly signsOutOfBoth: () => void;
};

export const ThePlayer = createContext<ThePlayer>({
  signedInAs: nothing,
  onSignedOut: () => () => undefined,
  whenSignedIn: () => null,
  whenSigningIn: () => null,
  whenSignedOut: show => show({justNow: false}),
  leavesForLichess: () => asyncFailure('blocked'),
  startsComputerGame: () => asyncFailure('signedOut'),
  playsMove: () => asyncFailure('signedOut'),
  resignsGame: () => asyncFailure('signedOut'),
  followsComputerGame: () => () => undefined,
  listsGames: () => asyncFailure('signedOut'),
  signsOut: () => undefined,
  signsOutOfBoth: () => undefined
});
