import {Maybe} from '@ryandur/sand';
import {unions} from '@components/unions';
import {Ending} from './ending';

type Ended = {readonly type: 'ended'; readonly ending: Ending};
type InPlay = {readonly type: 'inPlay'; readonly canClaimDraw: () => boolean};

export type GameState = Ended | InPlay;

const endingIn = (state: GameState): Maybe<Ending> =>
  unions.someCaseOf(state, {ended: ({ending}): Ending => ending});

const canClaimDraw = (state: GameState): boolean =>
  unions.someCaseOf(state, {inPlay: (open): boolean => open.canClaimDraw()}).orElse(false);

export const gameState = {endingIn, canClaimDraw};
