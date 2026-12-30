import {has} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {ColorChoice} from '@components/lichess';
import {chessPlaces} from './chessPlaces';

export type PlayerCount = '1' | '2';

type Level = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

type NewGameForm = {
  readonly players: PlayerCount;
  readonly friend: string;
  readonly level: Level;
  readonly color: ColorChoice;
  readonly forPlayers: (players: PlayerCount) => void;
  readonly forFriend: (friend: string) => void;
  readonly atLevel: (level: Level) => void;
  readonly playing: (color: ColorChoice) => void;
};

type Choices = {
  'games-players': PlayerCount;
  'games-friend': string;
  'games-level': Level;
  'games-color': ColorChoice;
};

const unchanged: Choices = {
  'games-players': '2', 'games-friend': '', 'games-level': '3', 'games-color': 'either'
};

export const useNewGame = (): NewGameForm => {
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
