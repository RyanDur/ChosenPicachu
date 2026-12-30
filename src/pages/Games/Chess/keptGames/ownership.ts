import {Maybe, maybe} from '@ryandur/sand';
import {lichessIds} from '@components/lichess';
import {KeptGame} from './keptGames';

export const ownership = {
  letsSee: (signedInAs: Maybe<string>) => ({owner}: KeptGame): boolean =>
    maybe(owner).map(name => signedInAs.map(player => lichessIds.areSame(player, name)).orElse(false)).orElse(true)
};
