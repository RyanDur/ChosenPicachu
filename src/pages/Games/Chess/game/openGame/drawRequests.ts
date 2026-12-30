import {has, maybe, Result} from '@ryandur/sand';
import {Listener} from '@components/store';
import {game, gameChange, GameRecord} from '@components/chess/game';
import {GameActionFailure} from '@components/lichess';
import {DrawReport, DrawRequest, Draws, draws, UnheardRequest} from '../draws';
import {drawFailures} from './drawFailures';
import {OpenGame, openGame} from './openGame';
import {DrawNotTaken, Followed, OpenGameAction, openGameChange} from './openGameChange';

export type DrawSender = (asked: DrawRequest) => Result.Async<void, GameActionFailure>;

const withDraws = (before: OpenGame, open: OpenGame, told: Draws): OpenGame => {
  const heard = draws.news(told, open.played.moves).orElse(undefined);
  const isNews = has(heard) && heard !== draws.news(before.draws, before.played.moves).orElse(undefined)
    && open.played.lastHappening === before.played.lastHappening;
  return {...(isNews ? openGame.after(open, gameChange.standingTold()) : open), draws: told};
};

const heardFrom = (before: OpenGame, open: OpenGame, {offered, moves}: Omit<DrawReport, 'shown'>): OpenGame =>
  withDraws(before, open, draws.heardFrom(open.draws, {offered, moves, shown: open.played.moves}));

// Lichess ends every draw the same way, and an offer that stood with no move after it says which were agreed
const endedAsAgreed = (open: OpenGame, {record, offered}: Followed): GameRecord => {
  const {moves, ending} = record;
  const isDrawn = maybe(ending).map(({type}) => type === 'drawnWithNoReason').orElse(false);
  const isAgreed = isDrawn && game.areSameMoves(openGame.settledMoves(open), moves)
    && draws.stands(draws.heardFrom(open.draws, {offered, moves, shown: moves}));
  return isAgreed ? {moves, ending: {type: 'drawn'}} : record;
};

const asked = (open: OpenGame, request: DrawRequest): OpenGame =>
  ({...open, draws: draws.asking(open.draws, request)});

const taken = (open: OpenGame, request: DrawRequest): OpenGame =>
  withDraws(open, open, draws.taken(open.draws, request, open.played.moves));

const explained = (open: OpenGame, because: string): OpenGame => has(open.played.ending)
  ? open
  : {...openGame.explained(open, because), draws: draws.notTaken(open.draws)};

const notTaken = (open: OpenGame, {asked: request, why}: DrawNotTaken): OpenGame => open.draws.asked === request
  ? explained(open, drawFailures.said(request, why))
  : open;

const unheardOutcomes: Readonly<Record<UnheardRequest, (open: OpenGame) => OpenGame>> = {
  offered: open => explained(open, drawFailures.unheardSaid('offered')),
  accepted: open => {
    const told = draws.notTaken(open.draws);
    return draws.isOffered(told, open.played.moves)
      ? explained(open, drawFailures.unheardSaid('accepted'))
      : {...open, draws: told};
  }
};

const unheard = (open: OpenGame): OpenGame =>
  draws.unheard(open.draws).map(request => unheardOutcomes[request](open)).orElse(open);

const sendsWith = (send?: DrawSender): Listener<OpenGame, OpenGameAction> => (previous, current, dispatch) => {
  const {draws: asking} = current();
  maybe(asking.asked === previous.draws.asked ? undefined : asking).mBind(draws.toSend).and(maybe(send))
    .map(([request, sends]) => sends(request)
      .onSuccess(() => dispatch(openGameChange.drawTaken({asked: request})))
      .onFailure(why => dispatch(openGameChange.drawNotTaken({asked: request, why}))));
};

export const drawRequests = {heardFrom, endedAsAgreed, asked, taken, notTaken, unheard, sendsWith};
