import * as schema from 'schemawax';
import {Paths} from '@navigation';
import {addressQuery, numberParam} from '@navigation/search-params';
import {Clock, clockInTheAddress} from './clock';

const boardParam = {'games-board': schema.string};

const moveParam = {'games-move': numberParam};

const movesCardParam = {'games-details': schema.literalUnion('shown', 'hidden')};

const newGameParams = {
  'games-players': schema.literalUnion('1', '2'),
  'games-level': schema.literalUnion('1', '2', '3', '4', '5', '6', '7', '8'),
  'games-color': schema.literalUnion('white', 'either', 'black')
};

const playHeading = 'chess-play';

const gameRegion = 'chess-game';

const newGame = 'new';

const choicesForTheBoard = Object.keys({...moveParam, ...newGameParams});

export const chessPlaces = {
  boardParam,
  moveParam,
  movesCardParam,
  newGameParams,
  moveNames: Object.keys(moveParam),
  leftAtTheBoard: [...choicesForTheBoard, ...clockInTheAddress.names],
  leftBeforeTheFirstMove: choicesForTheBoard,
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
