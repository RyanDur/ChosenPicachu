import {maybe, Maybe} from '@ryandur/sand';
import {Step} from './model';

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

const isUpright = (board: HTMLElement): boolean => getComputedStyle(board).writingMode === 'sideways-lr';

const on = (board: HTMLElement, key: string): Maybe<Step> =>
  maybe((isUpright(board) ? whiteAtTheBottom : whiteAtTheLeft)[key]);

export const arrowSteps = {on};
