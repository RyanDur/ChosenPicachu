import {actions} from '@components/store';
import {DrawRequest} from '../draws';

export type PlayerAction =
  | {readonly type: 'resignationChosen'}
  | {readonly type: 'drawAsked'; readonly asked: DrawRequest};

const action = actions.creatorsOf<PlayerAction>();

export const playerAction = {
  resignationChosen: action('resignationChosen'),
  drawAsked: action('drawAsked')
};
