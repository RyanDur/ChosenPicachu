import {has} from '@ryandur/sand';
import {useDecodedSearchParams} from '@navigation/search-params';
import {chessPlaces} from './chessPlaces';
import {ColorAsked} from './lichess';

type Players = '1' | '2';

type Where = 'local' | 'online';

type Level = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

type Against = 'computer' | 'friend' | 'someoneHere';

type NewGame = {
  readonly against: Against;
  readonly players: Players;
  readonly where: Where;
  readonly friend: string;
  readonly level: Level;
  readonly color: ColorAsked;
  readonly forPlayers: (players: Players) => void;
  readonly playedAt: (where: Where) => void;
  readonly forFriend: (friend: string) => void;
  readonly atLevel: (level: Level) => void;
  readonly playing: (color: ColorAsked) => void;
};

type Choices = {
  'games-players': Players;
  'games-where': Where;
  'games-friend': string;
  'games-level': Level;
  'games-color': ColorAsked;
};

const unchanged: Choices = {
  'games-players': '2', 'games-where': 'local', 'games-friend': '', 'games-level': '3', 'games-color': 'either'
};

const twoPlayersAt: Record<Where, Against> = {local: 'someoneHere', online: 'friend'};

export const useNewGame = (): NewGame => {
  const {
    'games-players': players, 'games-where': where, 'games-friend': friend, 'games-level': level, 'games-color': color,
    keep, without
  } = useDecodedSearchParams<Choices, Choices>(chessPlaces.newGameParams, unchanged);
  const choosing = <Name extends keyof Choices>(name: Name) => (chosen: Choices[Name]): void =>
    chosen === unchanged[name] ? without([name]) : keep({[name]: chosen});
  const againstTheComputer = players === '1';
  return {
    against: againstTheComputer ? 'computer' : twoPlayersAt[where],
    players, friend, level, color,
    where: againstTheComputer ? 'online' : where,
    forPlayers: choosing('games-players'), playedAt: choosing('games-where'),
    forFriend: named => has(named)
      ? keep({'games-friend': named}, {replace: true})
      : without(['games-friend'], {replace: true}),
    atLevel: choosing('games-level'), playing: choosing('games-color')
  };
};
