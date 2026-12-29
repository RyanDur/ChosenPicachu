import {Maybe, maybe} from '@ryandur/sand';
import {lichessIds} from '@components/lichess';
import {KeptGame} from './keptGames';

const isSamePlayer = (name: string, other: string): boolean => lichessIds.of(name) === lichessIds.of(other);

export const ownership = {
  letsSee: (signedInAs: Maybe<string>) => ({owner}: KeptGame): boolean =>
    maybe(owner).map(name => signedInAs.map(player => isSamePlayer(player, name)).orElse(false)).orElse(true)
};
