import {maybe, Maybe, nothing} from '@ryandur/sand';
import {Step} from '@components/chess';
import {ModifierKeys, modifierKeys} from '@components/modifierKeys';

type KeyPress = ModifierKeys & {readonly key: string};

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

const stepOf = (board: HTMLElement, pressed: KeyPress): Maybe<Step> => modifierKeys.isBrowserShortcut(pressed)
  ? nothing()
  : maybe(maybe(turned[bottomSideOf(board)]).orElse(stepsWithWhiteAtLeft)[pressed.key]);

export const arrowSteps = {
  on: (board: HTMLElement, pressed: KeyPress) => ({
    whenStepped: (goes: (step: Step) => void): void => {
      stepOf(board, pressed).map(goes);
    }
  })
};
