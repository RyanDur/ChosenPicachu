import {maybe, Maybe} from '@ryandur/sand';
import {Step} from '@components/chess';

type ArrowSteps = Readonly<Partial<Record<string, Step>>>;

const whiteLeftSteps: ArrowSteps = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

const whiteBottomSteps: ArrowSteps = {
  ArrowLeft: 'up',
  ArrowRight: 'down',
  ArrowUp: 'right',
  ArrowDown: 'left'
};

const blackBottomSteps: ArrowSteps = {
  ArrowLeft: 'down',
  ArrowRight: 'up',
  ArrowUp: 'left',
  ArrowDown: 'right'
};

const turned: Readonly<Partial<Record<string, ArrowSteps>>> = {
  white: whiteBottomSteps,
  black: blackBottomSteps
};

const bottomSideOf = (board: HTMLElement): string => getComputedStyle(board).getPropertyValue('--at-the-bottom').trim();

const on = (board: HTMLElement, key: string): Maybe<Step> =>
  maybe(maybe(turned[bottomSideOf(board)]).orElse(whiteLeftSteps)[key]);

export const arrowSteps = {on};
