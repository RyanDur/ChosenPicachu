import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

export type MenuChoice =
  | {readonly type: 'notChosen'}
  | {readonly type: 'chosen'; readonly runs: () => void};

export type MenuChoiceChange =
  | {readonly type: 'chosen'; readonly runs: () => void}
  | {readonly type: 'ran'};

const initial: MenuChoice = {type: 'notChosen'};

const reduce = reducers.from<MenuChoice, MenuChoiceChange>({
  chosen: (_, {runs}): MenuChoice => ({type: 'chosen', runs}),
  ran: (): MenuChoice => initial
});

const change = actions.creatorsOf<MenuChoiceChange>();

const chosen = change('chosen');
const ran = change('ran');

const whenChosen = (choice: MenuChoice, run: (runs: () => void) => void): void =>
  unions.someCaseOf(choice, {chosen: ({runs}): void => run(runs)}).orElse(undefined);

export const menuChoices = {initial, reduce, chosen, ran, whenChosen};
