import {ReactNode, useContext} from 'react';
import {empty, has, maybe, not} from '@ryandur/sand';
import {unions} from '@components/unions';
import {usePlayer} from '@components/lichess';
import type {FriendList, PresenceFailure} from '@components/lichess/otherPlayers';
import type {FriendsPermission} from '@components/lichess/signIn';
import {useIsPhone} from '@page/pageWindow';
import {FriendPage, friendPages} from './friendPages';
import {
  FriendBook, friendBook, FriendsQuestion, FriendStatus, LastGameAnswer, MissingFriendsReason, StopReason
} from './friendBook';
import {FriendsContext} from './friendsContext';

type RatingViews = {
  readonly rated: (rating: number) => ReactNode;
  readonly notKnown: () => ReactNode;
  readonly unrated: () => ReactNode;
};

type FriendsView = {
  readonly needsApproval: boolean;
  readonly isListed: boolean;
  readonly said: string;
  readonly search: string;
  readonly opened: FriendPage;
  readonly found: readonly string[];
  readonly whenRated: (name: string, shown: RatingViews) => ReactNode;
  readonly whenSeen: (name: string, show: (seen: FriendStatus) => ReactNode) => ReactNode;
  readonly whenHeard: (name: string, show: (heard: LastGameAnswer) => ReactNode) => ReactNode;
};

const missingSaid: Record<MissingFriendsReason, string> = {
  busy: 'Lichess is busy, so the players you follow are missing here. Reload the page in a minute to ask again.',
  silent: 'Lichess did not answer, so the players you follow are missing here. ' +
    'Reload the page in a minute to ask again.',
  notPermitted: ''
};

const reasons: Record<StopReason | PresenceFailure, string> = {
  busy: 'Lichess is busy',
  silent: 'Lichess did not answer',
  unreadable: 'Lichess sent something unreadable'
};

const listFormat = new Intl.ListFormat('en-US', {type: 'conjunction'});

const friendsQuestions: readonly FriendsQuestion[] = ['presence', 'ratings', 'lastPlayed'];

const missingAnswerNames: Record<FriendsQuestion, string> = {
  presence: 'who is online',
  ratings: 'the ratings of the players found',
  lastPlayed: 'when you last played'
};

const unansweredSaid = (known: FriendBook, questions: readonly FriendsQuestion[]): string =>
  friendBook.missingAnswers(known, questions).map(({questions: unanswered, why}) => {
    const missing = listFormat.format(unanswered.map(question => missingAnswerNames[question]));
    return `${reasons[why]}, so ${missing} may be missing here. Reload the page in a minute to ask again.`;
  }).orElse('');

const listedSaid = ({friends, isWhole}: FriendList): string => {
  if (not(isWhole)) return 'Lichess stopped before the end of your list, so some players may be missing here. ' +
    'Reload the page in a minute to ask again.';
  return empty(friends) ? 'You follow nobody on Lichess yet. Follow a player there, and they are listed here.' : '';
};

export const useFriends = (): FriendsView => {
  const {known, page, search} = useContext(FriendsContext);
  const {friendsPermission} = usePlayer();
  const isPhone = useIsPhone();
  const {listing} = known;
  const wasRefused = unions.someCaseOf(listing, {
    notListed: ({why}): boolean => why === 'notPermitted'
  }).orElse(false);
  const listingSaid = unions.caseOf(listing, {
    asking: (): string => 'Asking Lichess who you follow.',
    listed: ({listed}): string => listedSaid(listed),
    notListed: ({why}): string => missingSaid[why]
  });
  const found = friendBook.notFollowedYet(known, search);
  const isAnswerShown: Record<FriendsQuestion, boolean> = {
    presence: true, ratings: not(isPhone) && has(found), lastPlayed: not(isPhone)
  };
  const needsApproval: Record<FriendsPermission, boolean> = {given: wasRefused, notGiven: true, beingGiven: false};
  return {
    needsApproval: needsApproval[friendsPermission('follow:read')],
    said: listingSaid || unansweredSaid(known, friendsQuestions.filter(question => isAnswerShown[question])),
    isListed: friendBook.hasList(known),
    search,
    opened: friendPages.opened(
      friendBook.friendsMatching(known, search), page, has(search) ? ' in your list that match' : ''
    ),
    found,
    whenRated: (name, {rated, notKnown, unrated}) => maybe(friendBook.ratingOf(known, name).rapid)
      .map(rating => rating === 'notKnown' ? notKnown() : rated(rating)).orElse(unrated()),
    whenSeen: (name, show) => friendBook.statusOf(known, name).map(show).orElse(null),
    whenHeard: (name, show) => friendBook.lastGameWith(known, name).map(show).orElse(null)
  };
};
