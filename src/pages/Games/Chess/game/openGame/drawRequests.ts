import {has, maybe, not, Result} from '@ryandur/sand';
import {Listener} from '@components/store';
import {game, gameChange, GameRecord} from '@components/chess/game';
import {gameState} from '@components/chess/rules';
import {GameActionFailure} from '@components/lichess';
import {DrawReport, DrawRequest, Draws, draws, UnheardRequest} from '../draws';
import {drawFailures} from './drawFailures';
import {OpenGame, openGame} from './openGame';
import {DrawNotTaken, OpenGameAction, openGameChange} from './openGameChange';

export type DrawSender = (asked: DrawRequest) => Result.Async<void, GameActionFailure>;

const withDraws = (before: OpenGame, open: OpenGame, told: Draws): OpenGame => {
  const heard = draws.news(told, open.played.moves).orElse(undefined);
  const isNews = has(heard) && heard !== draws.news(before.draws, before.played.moves).orElse(undefined)
    && open.played.lastHappening === before.played.lastHappening;
  return {...(isNews ? openGame.after(open, gameChange.standingTold()) : open), draws: told};
};

const heardFrom = (before: OpenGame, open: OpenGame, {offered, moves}: Omit<DrawReport, 'shown'>): OpenGame =>
  withDraws(before, open, draws.heardFrom(open.draws, {offered, moves, shown: open.played.moves}));

// Lichess ends the game on a third repetition when the player who repeated has offered a draw, and looks for one
// before it takes an accepted offer (Drawer.scala, lichess-org/lila), so a draw there was never agreed
const isRepeated = (moves: GameRecord['moves']): boolean =>
  gameState.canClaimDraw(game.state(game.comeBackTo({moves, decider: 'server'})));

// Lichess gives an agreed draw the status it gives one by repetition or the fifty-move rule, and clears the offer as
// the game ends (finishUnsets in GameRepo.scala, lichess-org/lila), so the offer that stood before, with no move after
// it, says which were agreed. It counts a player whose time runs out under the other's offer as having accepted it
// (outOfTime in Finisher.scala there), so that draw is said to be agreed too
const endedAsAgreed = (open: OpenGame, {moves, ending}: GameRecord): GameRecord => {
  const isDrawn = maybe(ending).map(({type}) => type === 'drawnWithNoReason').orElse(false);
  const isAgreed = isDrawn && draws.stands(open.draws) && game.areSameMoves(openGame.settledMoves(open), moves)
    && not(isRepeated(moves));
  return isAgreed ? {moves, ending: {type: 'drawn'}} : {moves, ending};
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
