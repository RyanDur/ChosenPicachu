import * as schema from 'schemawax';
import {Paths} from '@navigation';

export const gamePlaces = {
  boardParam: {'games-board': schema.string},
  newGame: 'new',
  playHeading: 'chess-play',
  boardsHeading: 'chess-boards',
  openGame: 'chess-game',
  landsOnTheGame: (hash: string): boolean => hash === '#chess-game',
  toGame: (id: string): string => `${Paths.games}?games-board=${id}#chess-game`,
  dashboard: `${Paths.games}#chess-play`
};
