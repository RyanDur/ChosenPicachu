import * as schema from 'schemawax';
import {Paths} from '@navigation';

const playHeading = 'chess-play';

const gameRegion = 'chess-game';

export const chessPlaces = {
  boardParam: {'games-board': schema.string},
  newGame: 'new',
  playHeading,
  boardsHeading: 'chess-boards',
  gameRegion,
  landsOnTheGame: (hash: string): boolean => hash === `#${gameRegion}`,
  toGame: (id: string): string => `${Paths.games}?games-board=${id}#${gameRegion}`,
  dashboard: `${Paths.games}#${playHeading}`
};
