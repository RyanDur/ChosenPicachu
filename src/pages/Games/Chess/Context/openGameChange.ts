import {Move, SoFar} from '../model';
import {NotKept} from '../kept';
import {WhyNotTaken} from '../lichess';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};
export type Followed = {readonly type: 'followed'; readonly soFar: SoFar};
export type OutMove = {readonly move: Move; readonly after: readonly Move[]};
export type NotPlayed = {readonly type: 'notPlayed'; readonly out: OutMove; readonly why: WhyNotTaken};
export type Resigning = {readonly type: 'resigning'};
export type NotResigned = {readonly type: 'notResigned'; readonly why: WhyNotTaken};

export const openGameChange = {
  keepingTold: (notKept?: NotKept): KeepingTold => ({type: 'keepingTold', notKept}),
  followed: (soFar: SoFar): Followed => ({type: 'followed', soFar}),
  notPlayed: (out: OutMove, why: WhyNotTaken): NotPlayed => ({type: 'notPlayed', out, why}),
  resigning: (): Resigning => ({type: 'resigning'}),
  notResigned: (why: WhyNotTaken): NotResigned => ({type: 'notResigned', why})
};
