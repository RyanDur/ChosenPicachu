import {Maybe, maybe} from '@ryandur/sand';
import {KeptGame} from './keptGames';

const isSamePlayer = (name: string, other: string): boolean => name.toLowerCase() === other.toLowerCase();

export const ownership = {
  letsSee: (signedInAs: Maybe<string>) => ({owner}: KeptGame): boolean =>
    maybe(owner).map(name => signedInAs.map(player => isSamePlayer(player, name)).orElse(false)).orElse(true)
};
