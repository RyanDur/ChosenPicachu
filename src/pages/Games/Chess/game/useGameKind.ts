import {maybe, some} from '@ryandur/sand';
import {gameSetUp} from '../gameSetUp';
import {GameKind, gameKind} from '../gameKind';
import {useKeptGames} from '../keptGames';
import {useFollowedGame} from './followedGame';

type KindOfGame = {
  readonly title: string;
  readonly kindOr: (unknown: GameKind) => GameKind;
};

export const useGameKind = (id: string): KindOfGame => {
  const {gameOn} = useKeptGames();
  const {position} = useFollowedGame();
  const known = gameOn(id).map((kept): GameKind => kept).or(() => maybe(position).map(gameSetUp.online));
  return {
    title: known.map(gameSetUp.title).orElse(''),
    kindOr: unknown => gameKind.of(known.or(() => some(unknown)))
  };
};
