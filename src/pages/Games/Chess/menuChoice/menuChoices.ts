import {actions, reducers} from '@components/store';
import {Side} from '../model';

export type Chosen =
  | {readonly type: 'claimsADraw'}
  | {readonly type: 'agreesADraw'}
  | {readonly type: 'resigns'; readonly side: Side}
  | {readonly type: 'offersADraw'}
  | {readonly type: 'resignsOnline'}
  | {readonly type: 'playsAgain'};

export type MenuChoice =
  | {readonly type: 'notChosen'}
  | {readonly type: 'chosen'; readonly chose: Chosen};

export type MenuChoiceChange =
  | {readonly type: 'chosen'; readonly chose: Chosen}
  | {readonly type: 'ran'};

const initial: MenuChoice = {type: 'notChosen'};

const reduce = reducers.from<MenuChoice, MenuChoiceChange>({
  chosen: (_, {chose}): MenuChoice => ({type: 'chosen', chose}),
  ran: (): MenuChoice => initial
});

const change = actions.creatorsOf<MenuChoiceChange>();

const chosen = change('chosen');
const ran = change('ran');

export const menuChoices = {initial, reduce, chosen, ran};
