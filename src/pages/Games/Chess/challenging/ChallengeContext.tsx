import {FC, PropsWithChildren, ReactNode, useEffect, useReducer} from 'react';
import {has, not} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {useListedFriends} from '../friends';
import {FriendAsked, usePlayer} from '../lichess';
import {challenges} from './challenges';
import {TheChallenge} from './theChallenge';

type Connection = {readonly letsGo: () => void};

type Connected = {readonly type: 'connected'; readonly letsGo: () => void};
type Disconnected = {readonly type: 'disconnected'};
type ConnectionChange = Connected | Disconnected;

const change = actions.creatorsOf<ConnectionChange>();
const connected = change('connected');
const disconnected = change('disconnected');

const unconnected: Connection = {letsGo: () => undefined};

const reduce = reducers.from<Connection, ConnectionChange>({
  connected: (_, {letsGo}): Connection => ({letsGo}),
  disconnected: (): Connection => unconnected
});

export const ChallengeContext: FC<PropsWithChildren> = ({children}) => {
  const {signedInAs, challengesAFriend} = usePlayer();
  const player = signedInAs().orElse('');
  const {areAllKnown} = useListedFriends();
  const [challenge, dispatch] = useReducer(challenges.reduce, player, challenges.initial);
  const [connection, dispatchConnection] = useReducer(reduce, unconnected);
  if (challenge.player !== player) dispatch(challenges.playerChanged({player}));

  useEffect(() => connection.letsGo, [connection]);

  const sends = (asked: FriendAsked): void => {
    const friend = asked.friend.trim();
    if (challenges.isAsking(challenge)) return;
    if (not(has(friend))) return dispatch(challenges.friendNotChosen());
    if (challenges.isOwnName(challenge, friend)) return dispatch(challenges.ownNameChosen());
    if (not(challenges.isAPlayersName(friend))) return dispatch(challenges.notAPlayersName({friend}));
    if (areAllKnown && not(asked.isListed)) return dispatch(challenges.notInTheList({friend}));
    dispatch(challenges.asked({friend}));
    if (not(challenges.sends(challenge, friend))) return;
    const letsGo = challengesAFriend({...asked, friend}, news => dispatch(challenges.heard({news})));
    dispatchConnection(connected({letsGo}));
  };

  const choosesAnotherGame = (): void => {
    dispatch(challenges.otherGameChosen());
    dispatchConnection(disconnected());
  };

  const choosesAFriend = (): void => dispatch(challenges.friendChosen());

  const whenAccepted = (show: (id: string) => ReactNode): ReactNode =>
    challenges.gameAccepted(challenge).map(show).orElse(null);

  return <TheChallenge.Provider value={{challenge, sends, choosesAnotherGame, choosesAFriend, whenAccepted}}>
    {children}
  </TheChallenge.Provider>;
};
