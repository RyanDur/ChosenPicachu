import {createContext} from 'react';
import {asyncFailure} from '@ryandur/sand';
import type {PlayerActs} from './playerSession';

export const PlayerActsContext = createContext<PlayerActs>({
  startsComputerGame: () => asyncFailure('signedOut'),
  playsMove: () => asyncFailure('signedOut'),
  resignsGame: () => asyncFailure('signedOut'),
  agreesToDraw: () => asyncFailure('signedOut'),
  declinesDraw: () => asyncFailure('signedOut'),
  saysInGame: () => asyncFailure('signedOut'),
  followsGame: () => () => undefined,
  readsWaitingChat: () => () => undefined,
  hearsChallenges: () => () => undefined,
  acceptsChallenge: () => asyncFailure('signedOut'),
  declinesChallenge: () => asyncFailure('signedOut'),
  challengesFriend: () => () => undefined,
  listsGames: () => asyncFailure('signedOut'),
  listsFriends: () => asyncFailure('signedOut'),
  lastPlayedWith: () => asyncFailure('signedOut'),
  seesFriends: () => asyncFailure('silent'),
  findsPlayers: () => asyncFailure('silent'),
  ratesPlayers: () => asyncFailure('silent'),
  followsPlayer: () => asyncFailure('signedOut')
});
