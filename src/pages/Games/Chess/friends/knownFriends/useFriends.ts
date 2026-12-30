import {ReactNode, useContext} from 'react';
import {empty, has, maybe, Maybe, not, nothing} from '@ryandur/sand';
import {unions} from '@components/unions';
import {usePlayer} from '@components/lichess';
import type {Friend, FriendList, PresenceFailure, SearchFailure} from '@components/lichess/otherPlayers';
import type {FriendsPermission} from '@components/lichess/signIn';
import {useIsPhone} from '@page/pageWindow';
import {FriendPage, friendPages} from './friendPages';
import {
  FriendBook, friendBook, friendList, FriendsQuestion, FriendStatus, LastGame, MissingFriendsReason, StopReason
} from './friendBook';
import {FriendsContext} from './friendsContext';

type RatingViews = {
  readonly rated: (rating: number) => ReactNode;
  readonly notKnown: () => ReactNode;
  readonly unrated: () => ReactNode;
};

type FriendsView = {
  readonly stoppedAsking: boolean;
  readonly needsApproval: boolean;
  readonly isListed: boolean;
  readonly said: string;
  readonly search: string;
  readonly opened: FriendPage;
  readonly found: readonly Friend[];
  readonly whenRated: (name: string, shown: RatingViews) => ReactNode;
  readonly whenSeen: (name: string, show: (seen: FriendStatus) => ReactNode) => ReactNode;
  readonly whenHeard: (name: string, show: (heard: LastGame) => ReactNode, unheard: () => ReactNode) => ReactNode;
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

type MissingAnswers = {
  readonly presenceFailure: Maybe<PresenceFailure>;
  readonly ratingFailure: Maybe<SearchFailure>;
  readonly stopReason: Maybe<StopReason>;
  readonly unanswered: readonly FriendsQuestion[];
};

const missingAnswers = ({presences, ratings, lastGames, unanswered}: FriendBook): MissingAnswers => ({
  presenceFailure: presences.failure, ratingFailure: ratings.failure, stopReason: lastGames.stopReason, unanswered
});

const missingAnswersOnPhone = (known: FriendBook): MissingAnswers =>
  ({...missingAnswers(known), ratingFailure: nothing(), stopReason: nothing()});

const unansweredSaid = (
  {presenceFailure, ratingFailure, stopReason, unanswered}: MissingAnswers, found: readonly Friend[]
): string => {
  const notSeen = presenceFailure.map(why => reasons[why]).orElse('');
  const notRated = has(found) ? ratingFailure.map(why => reasons[why]).orElse('') : '';
  const stopped = stopReason.map(why => reasons[why]).orElse('');
  const given: Record<FriendsQuestion, string> = {presence: notSeen, ratings: notRated, lastPlayed: stopped};
  const missing = listFormat.format([
    has(notSeen) ? 'who is online' : '',
    has(notRated) ? 'the ratings of the players found' : '',
    has(stopped) ? 'when you last played' : ''
  ].filter(has));
  const reason = maybe([...unanswered].reverse().find(question => has(given[question])))
    .map(question => given[question]).orElse('');
  return has(missing)
    ? `${reason}, so ${missing} may be missing here. Reload the page in a minute to ask again.`
    : '';
};

const listedSaid = ({friends, isWhole}: FriendList): string => {
  if (not(isWhole)) return 'Lichess stopped before the end of your list, so some players may be missing here. ' +
    'Reload the page in a minute to ask again.';
  return empty(friends) ? 'You follow nobody on Lichess yet. Follow a player there, and they are listed here.' : '';
};

export const useFriends = (): FriendsView => {
  const {known, page, search} = useContext(FriendsContext);
  const {friendsPermission} = usePlayer();
  const isPhone = useIsPhone();
  const {listing, lastGames, presences} = known;
  const wasRefused = unions.someCaseOf(listing, {
    notListed: ({why}): boolean => why === 'notPermitted'
  }).orElse(false);
  const listingSaid = unions.caseOf(listing, {
    asking: (): string => 'Asking Lichess who you follow.',
    listed: ({listed}): string => listedSaid(listed),
    notListed: ({why}): string => missingSaid[why]
  });
  const found = friendBook.notFollowedYet(known, search);
  const needsApproval: Record<FriendsPermission, boolean> = {given: wasRefused, notGiven: true, beingGiven: false};
  return {
    needsApproval: needsApproval[friendsPermission('follow:read')],
    said: listingSaid || unansweredSaid(isPhone ? missingAnswersOnPhone(known) : missingAnswers(known), found),
    isListed: listing.type === 'listed',
    search,
    opened: friendPages.opened(
      friendList.matching(listing, search), page, has(search) ? ' in your list that match' : ''
    ),
    found,
    stoppedAsking: lastGames.stopReason.either(() => true, () => false),
    whenRated: (name, {rated, notKnown, unrated}) => maybe(friendBook.ratingOf(known, name).rapid)
      .map(rating => rating === 'notKnown' ? notKnown() : rated(rating)).orElse(unrated()),
    whenSeen: (name, show) => maybe(presences.seen.get(name))
      .or(() => presences.failure.map((): FriendStatus => 'notKnown')).map(show).orElse(null),
    whenHeard: (name, show, unheard) => maybe(lastGames.heard.get(name)).map(show).orElse(unheard())
  };
};
