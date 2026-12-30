import {has, maybe, not, Result} from '@ryandur/sand';
import {Listener} from '@components/store';
import {GameActionFailure} from '@components/lichess';
import {OpenGame, openGame} from './openGame';
import {OpenGameAction, openGameChange} from './openGameChange';
import {resignationFailures} from './resignationFailures';

export type ResignationSender = () => Result.Async<void, GameActionFailure>;

const chosen = (open: OpenGame): OpenGame => ({...open, isResigning: true});

const notTaken = (open: OpenGame, why: GameActionFailure): OpenGame => has(open.played.ending)
  ? open
  : {...openGame.explained(open, resignationFailures.said(why)), isResigning: false};

const sendsWith = (send?: ResignationSender): Listener<OpenGame, OpenGameAction> => (previous, current, dispatch) => {
  if (previous.isResigning || not(current().isResigning)) return;
  maybe(send).map(sends => sends().onFailure(why => dispatch(openGameChange.notResigned({why}))));
};

export const resignation = {chosen, notTaken, sendsWith};
