import {Move} from '../model';
import {NotKept} from '../kept';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};
export type Followed = {readonly type: 'followed'; readonly moves: readonly Move[]};

export const openGameChange = {
  keepingTold: (notKept?: NotKept): KeepingTold => ({type: 'keepingTold', notKept}),
  followed: (moves: readonly Move[]): Followed => ({type: 'followed', moves})
};
