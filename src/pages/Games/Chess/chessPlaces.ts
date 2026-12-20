import * as schema from 'schemawax';
import {Paths} from '@navigation';
import {numberParam} from '@navigation/search-params';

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

export const chessPlaces = {
  boardParam,
  moveParam,
  movesCardParam,
  newGameParams,
  moveNames: Object.keys(moveParam),
  leftAtTheBoard: Object.keys({...moveParam, ...newGameParams}),
  gameNames: Object.keys({...boardParam, ...moveParam}),
  newGame: 'new',
  playHeading,
  boardsHeading: 'chess-boards',
  gameRegion,
  landsOnTheGame: (hash: string): boolean => hash === `#${gameRegion}`,
  toGame: (id: string): string => `${Paths.games}?games-board=${id}#${gameRegion}`,
  dashboard: `${Paths.games}#${playHeading}`
};
