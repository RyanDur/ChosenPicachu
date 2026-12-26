import {has} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';
import {ColorAsked} from './lichess';

export type Players = '1' | '2';

type Level = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

type NewGame = {
  readonly players: Players;
  readonly friend: string;
  readonly level: Level;
  readonly color: ColorAsked;
  readonly forPlayers: (players: Players) => void;
  readonly forFriend: (friend: string) => void;
  readonly atLevel: (level: Level) => void;
  readonly playing: (color: ColorAsked) => void;
};

type Choices = {
  'games-players': Players;
  'games-friend': string;
  'games-level': Level;
  'games-color': ColorAsked;
};

const unchanged: Choices = {
  'games-players': '2', 'games-friend': '', 'games-level': '3', 'games-color': 'either'
};

export const useNewGame = (): NewGame => {
  const {
    'games-players': players, 'games-friend': friend, 'games-level': level, 'games-color': color,
    keep, without
  } = useDecodedSearchParams<Choices, Choices>(chessPlaces.newGameParams, unchanged);
  const choosing = <Name extends keyof Choices>(name: Name) => (chosen: Choices[Name]): void =>
    chosen === unchanged[name] ? without([name]) : keep({[name]: chosen});
  return {
    players, friend, level, color,
    forPlayers: choosing('games-players'),
    forFriend: named => has(named)
      ? keep({'games-friend': named}, {replace: true})
      : without(['games-friend'], {replace: true}),
    atLevel: choosing('games-level'), playing: choosing('games-color')
  };
};
