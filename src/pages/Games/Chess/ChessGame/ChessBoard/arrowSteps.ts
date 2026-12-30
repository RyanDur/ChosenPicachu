import {maybe, Maybe} from '@ryandur/sand';
import {Step} from '@components/chess';

type ArrowSteps = Readonly<Partial<Record<string, Step>>>;

const stepsWithWhiteAtLeft: ArrowSteps = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
};

const stepsWithWhiteAtBottom: ArrowSteps = {
  ArrowLeft: 'up',
  ArrowRight: 'down',
  ArrowUp: 'right',
  ArrowDown: 'left'
};

const stepsWithBlackAtBottom: ArrowSteps = {
  ArrowLeft: 'down',
  ArrowRight: 'up',
  ArrowUp: 'left',
  ArrowDown: 'right'
};

const turned: Readonly<Partial<Record<string, ArrowSteps>>> = {
  white: stepsWithWhiteAtBottom,
  black: stepsWithBlackAtBottom
};

const bottomSideOf = (board: HTMLElement): string => getComputedStyle(board).getPropertyValue('--at-the-bottom').trim();

const on = (board: HTMLElement, key: string): Maybe<Step> =>
  maybe(maybe(turned[bottomSideOf(board)]).orElse(stepsWithWhiteAtLeft)[key]);

export const arrowSteps = {on};
