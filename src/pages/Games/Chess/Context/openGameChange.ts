import {Move} from '../model';
import {NotKept} from '../kept';
import {WhyNotPlayed} from '../lichess';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};
export type Followed = {readonly type: 'followed'; readonly moves: readonly Move[]};
export type OutMove = {readonly move: Move; readonly after: readonly Move[]};
export type NotPlayed = {readonly type: 'notPlayed'; readonly out: OutMove; readonly why: WhyNotPlayed};

export const openGameChange = {
  keepingTold: (notKept?: NotKept): KeepingTold => ({type: 'keepingTold', notKept}),
  followed: (moves: readonly Move[]): Followed => ({type: 'followed', moves}),
  notPlayed: (out: OutMove, why: WhyNotPlayed): NotPlayed => ({type: 'notPlayed', out, why})
};
