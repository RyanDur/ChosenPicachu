import {maybe, Maybe} from '@ryandur/sand';
import {Step} from '@components/chess';

type ArrowSteps = Readonly<Partial<Record<string, Step>>>;

const whiteAtTheLeft: ArrowSteps = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

const whiteAtTheBottom: ArrowSteps = {
  ArrowLeft: 'up',
  ArrowRight: 'down',
  ArrowUp: 'right',
  ArrowDown: 'left'
};

const blackAtTheBottom: ArrowSteps = {
  ArrowLeft: 'down',
  ArrowRight: 'up',
  ArrowUp: 'left',
  ArrowDown: 'right'
};

const turned: Readonly<Partial<Record<string, ArrowSteps>>> = {
  white: whiteAtTheBottom,
  black: blackAtTheBottom
};

const atTheBottomOf = (board: HTMLElement): string =>
  getComputedStyle(board).getPropertyValue('--at-the-bottom').trim();

const on = (board: HTMLElement, key: string): Maybe<Step> =>
  maybe(maybe(turned[atTheBottomOf(board)]).orElse(whiteAtTheLeft)[key]);

export const arrowSteps = {on};
