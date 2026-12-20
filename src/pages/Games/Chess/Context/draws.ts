import {has, maybe, Maybe, not} from '@ryandur/sand';
import {Move, Side} from '../model';

type Offered = {readonly by: Side; readonly isPlayers: boolean};

type DrawOffer = Offered & {readonly madeAt: number; readonly stands: boolean};

export type DrawAsked = 'accepting' | 'declining';

type Declined = {readonly at: number};

export type Draws = {
  readonly offer?: DrawOffer;
  readonly asked?: DrawAsked;
  readonly declined?: Declined;
};

export type DrawHeard = {
  readonly offered?: Offered;
  readonly moves: readonly Move[];
  readonly shown: readonly Move[];
};

const none: Draws = {};

const moverOf = (at: number): Side => at % 2 === 0 ? 'white' : 'black';

// a move turns a draw down, and Lichess still sends the offer with that move
const isTurnedDownBy = ({by, madeAt}: DrawOffer, moves: readonly Move[]): boolean =>
  moves.slice(madeAt).some((_, later) => moverOf(madeAt + later) !== by);

const offerIn = ({offer: known}: Draws, {offered, moves}: DrawHeard): Maybe<DrawOffer> =>
  maybe(offered).map((heard): DrawOffer => {
    const offer = maybe(known)
      .mBind(before => maybe(before.by === heard.by ? before : undefined))
      .orElse({...heard, madeAt: moves.length, stands: true});
    return {...offer, stands: offer.stands && not(isTurnedDownBy(offer, moves))};
  });

const stands = ({offer}: Draws): boolean => maybe(offer).map(standing => standing.stands).orElse(false);

const heardFrom = (draws: Draws, heard: DrawHeard): Draws => {
  const now = {...draws, offer: offerIn(draws, heard).orElse(undefined)};
  if (stands(now) || not(stands(draws))) return now;
  return {
    ...now,
    asked: undefined,
    declined: draws.asked === 'declining' ? {at: heard.shown.length} : draws.declined
  };
};

const asking = (draws: Draws, asked: DrawAsked): Draws => ({...draws, asked});

const taken = (draws: Draws, asked: DrawAsked, shown: readonly Move[]): Draws => {
  if (draws.asked !== asked || asked === 'accepting') return draws;
  const offer = maybe(draws.offer).map((before): DrawOffer => ({...before, stands: false})).orElse(undefined);
  return {offer, declined: {at: shown.length}};
};

const notTaken = (draws: Draws): Draws => ({...draws, asked: undefined});

const isOffered = (draws: Draws, shown: readonly Move[]): boolean => not(has(draws.asked)) && maybe(draws.offer)
  .map(offer => not(offer.isPlayers) && offer.stands && not(isTurnedDownBy(offer, shown)))
  .orElse(false);

const said = ({declined}: Draws, shown: readonly Move[]): string =>
  maybe(declined).map(({at}) => at === shown.length).orElse(false) ? 'You declined the draw.' : '';

export const draws = {none, stands, heardFrom, asking, taken, notTaken, isOffered, said};
