import {has, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {Move} from '@components/chess';
import {Side} from '@components/chess/pieces';

type DrawOffer = {readonly by: Side; readonly isPlayers: boolean};

type DatedOffer = DrawOffer & {readonly madeAt: number; readonly stands: boolean};

export type DrawRequest = 'offering' | 'accepting' | 'declining';

// Lichess said ok, and no line of the game has shown what came of it
export type UnheardRequest = 'offered' | 'accepted';

type DeclinedOffer = {readonly by: 'player' | 'opponent'; readonly at: number};

type News = 'waiting' | 'theyDeclined' | 'youDeclined';

export type Draws = {
  readonly offer?: DatedOffer;
  readonly asked?: DrawRequest | UnheardRequest;
  readonly lastOfferedAt?: number;
  readonly declined?: DeclinedOffer;
};

export type DrawReport = {
  readonly offered?: DrawOffer;
  readonly moves: readonly Move[];
  readonly shown: readonly Move[];
};

// Lichess takes no offer before both sides have moved, or ten moves each after the player's last one, and answers
// all the same as if it had (playerCanOfferDraw in GameExt.scala, lichess-org/lila)
const fewestMoves = 2;

const movesBetweenOffers = 20;

const none: Draws = {};

const moverOf = (at: number): Side => at % 2 === 0 ? 'white' : 'black';

// a move turns a draw down, and Lichess still sends the offer with that move
const isTurnedDownBy = ({by, madeAt}: DatedOffer, moves: readonly Move[]): boolean =>
  moves.slice(madeAt).some((_, later) => moverOf(madeAt + later) !== by);

const offerIn = ({offer: known}: Draws, {offered, moves}: DrawReport): Maybe<DatedOffer> =>
  maybe(offered).map((heard): DatedOffer => {
    const offer = maybe(known)
      .mBind(before => maybe(before.by === heard.by ? before : undefined))
      .orElse({...heard, madeAt: moves.length, stands: true});
    return {...offer, stands: offer.stands && not(isTurnedDownBy(offer, moves))};
  });

const stands = ({offer}: Draws): boolean => maybe(offer).map(standing => standing.stands).orElse(false);

// Lichess lets nobody take an offer back, so one that goes with no move after it was declined by the other side
// (Drawer.no in Drawer.scala, lichess-org/lila), or went as the game ended (finishUnsets in GameRepo.scala there)
const declinedBy = ({offer: before}: Draws, {moves, shown}: DrawReport): Maybe<DeclinedOffer> => {
  const at = shown.length;
  return maybe(before).mBind(offer => {
    if (offer.isPlayers) return some<DeclinedOffer>({by: 'opponent', at});
    return isTurnedDownBy(offer, moves) ? nothing() : some<DeclinedOffer>({by: 'player', at});
  });
};

const drawsWithOffer = (draws: Draws, offer: DatedOffer): Draws => {
  const heard: Draws = {...draws, offer, declined: offer.stands ? undefined : draws.declined};
  return offer.isPlayers ? {...heard, asked: undefined, lastOfferedAt: offer.madeAt} : heard;
};

const heardFrom = (draws: Draws, heard: DrawReport): Draws => {
  const now = offerIn(draws, heard).map(offer => drawsWithOffer(draws, offer)).orElse({...draws, offer: undefined});
  if (stands(now) || not(stands(draws))) return now;
  return {
    ...now,
    asked: undefined,
    declined: declinedBy(draws, heard).or(() => maybe(draws.declined)).orElse(undefined)
  };
};

const asking = (draws: Draws, asked: DrawRequest): Draws => ({...draws, asked});

const requestOutcomes: Readonly<Record<DrawRequest, (draws: Draws, shown: readonly Move[]) => Draws>> = {
  offering: draws => ({...draws, asked: 'offered'}),
  accepting: draws => ({...draws, asked: 'accepted'}),
  declining: (draws, shown) => ({
    ...draws,
    offer: maybe(draws.offer).map((before): DatedOffer => ({...before, stands: false})).orElse(undefined),
    asked: undefined,
    declined: {by: 'player', at: shown.length}
  })
};

const taken = (draws: Draws, asked: DrawRequest, shown: readonly Move[]): Draws =>
  draws.asked === asked ? requestOutcomes[asked](draws, shown) : draws;

const notTaken = (draws: Draws): Draws => ({...draws, asked: undefined});

const isAnswered = ({asked}: Draws): boolean =>
  asked === 'accepting' || asked === 'accepted' || asked === 'declining';

const isOffered = (draws: Draws, shown: readonly Move[]): boolean => not(isAnswered(draws)) && maybe(draws.offer)
  .map(offer => not(offer.isPlayers) && offer.stands && not(isTurnedDownBy(offer, shown)))
  .orElse(false);

const isWaiting = ({offer}: Draws): boolean =>
  maybe(offer).map(({isPlayers, stands: isStanding}) => isPlayers && isStanding).orElse(false);

const mayOffer = (draws: Draws, {length}: readonly Move[]): boolean =>
  not(has(draws.asked) || stands(draws)) && length >= fewestMoves
  && maybe(draws.lastOfferedAt).map(last => length > last + movesBetweenOffers).orElse(true);

const toSend = ({asked}: Draws): Maybe<DrawRequest> =>
  maybe(asked === 'offered' || asked === 'accepted' ? undefined : asked);

const unheard = ({asked}: Draws): Maybe<UnheardRequest> =>
  maybe(asked === 'offered' || asked === 'accepted' ? asked : undefined);

const declineNews: Readonly<Record<DeclinedOffer['by'], News>> = {player: 'youDeclined', opponent: 'theyDeclined'};

const news = (draws: Draws, shown: readonly Move[]): Maybe<News> => isWaiting(draws)
  ? some<News>('waiting')
  : maybe(draws.declined).mBind(({by, at}) => maybe(at === shown.length ? by : undefined))
    .map((by): News => declineNews[by]);

const said = (draws: Draws, shown: readonly Move[], opponent: string): string => {
  const sentences: Record<News, string> = {
    waiting: 'You offered a draw. Waiting for them.',
    theyDeclined: `${opponent} declined the draw.`,
    youDeclined: 'You declined the draw.'
  };
  return news(draws, shown).map(heard => sentences[heard]).orElse('');
};

export const draws = {
  none, stands, heardFrom, asking, taken, notTaken, isOffered, mayOffer, toSend, unheard, news, said
};
