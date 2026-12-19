import {Paths} from '@navigation';

export const gamePlaces = {
  playHeading: 'chess-play',
  openGame: 'chess-game',
  newGame: 'new',
  toGame: (id: string): string => `${Paths.games}?games-board=${id}#chess-game`
};
