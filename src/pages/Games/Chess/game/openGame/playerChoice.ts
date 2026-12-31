import {actions} from '@components/store';
import {DrawRequest} from '../draws';

export type PlayerChoice =
  | {readonly type: 'resignationChosen'}
  | {readonly type: 'drawAsked'; readonly asked: DrawRequest};

const choice = actions.creatorsOf<PlayerChoice>();

export const playerChoice = {
  resignationChosen: choice('resignationChosen'),
  drawAsked: choice('drawAsked')
};
