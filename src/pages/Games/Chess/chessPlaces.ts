import * as schema from 'schemawax';
import {has} from '@ryandur/sand';
import {Paths} from '@navigation';
import {addressQuery, numberParam} from '@navigation/search-params';
import {Clock, clockInTheAddress} from './clock';

const boardParam = {'games-board': schema.string};

const moveParam = {'games-move': numberParam};

const movesCardParam = {'games-details': schema.literalUnion('shown', 'hidden')};

const newGameParams = {
  'games-players': schema.literalUnion('1', '2'),
  'games-where': schema.literalUnion('local', 'online'),
  'games-friend': schema.string,
  'games-level': schema.literalUnion('1', '2', '3', '4', '5', '6', '7', '8'),
  'games-color': schema.literalUnion('white', 'either', 'black')
};

const friendsPageParam = {'games-friends-page': numberParam};

const friendsSearchParam = {'games-friends-search': schema.string};

const friendsParams = {'games-tab': schema.literal('friends'), ...friendsPageParam, ...friendsSearchParam};

const playHeading = 'chess-play';

const friendsList = 'chess-friends-list';

const gameRegion = 'chess-game';

const newGame = 'new';

const tabNames = Object.keys(friendsParams);

const leftBeforeTheFirstMove = [...Object.keys({...moveParam, ...newGameParams}), ...tabNames];

const friends = (page = 1, search = ''): string => `${Paths.games}${addressQuery.fromChoices({
  'games-tab': 'friends', ...page > 1 && {'games-friends-page': page},
  ...has(search) && {'games-friends-search': search}
})}`;

export const chessPlaces = {
  boardParam,
  moveParam,
  movesCardParam,
  newGameParams,
  friendsParams,
  tabNames,
  leftToChallenge: [...tabNames, 'games-players'],
  toChallenge: (friend: string): string => `${Paths.games}${addressQuery.fromChoices({
    'games-where': 'online', 'games-friend': friend
  })}#${playHeading}`,
  friendsSearchNames: Object.keys(friendsSearchParam),
  friendsPageNames: Object.keys(friendsPageParam),
  friends,
  friendsList,
  toFriendsList: (page: number, search = ''): string => `${friends(page, search)}#${friendsList}`,
  moveNames: Object.keys(moveParam),
  leftAtTheBoard: [...leftBeforeTheFirstMove, ...clockInTheAddress.names],
  leftBeforeTheFirstMove,
  gameNames: Object.keys({...boardParam, ...moveParam}),
  newGame,
  playHeading,
  boardsHeading: 'chess-boards',
  gameRegion,
  landsOnTheGame: (hash: string): boolean => hash === `#${gameRegion}`,
  toGame: (id: string): string => `${Paths.games}?games-board=${id}#${gameRegion}`,
  toNewGame: (clock?: Clock): string => {
    const asked = addressQuery.fromChoices({'games-board': newGame, ...clockInTheAddress.writtenFor(clock)});
    return `${Paths.games}${asked}#${gameRegion}`;
  },
  dashboard: `${Paths.games}#${playHeading}`
};
