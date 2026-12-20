import {TimeLeft} from '../clock';
import {Move, SoFar} from '../model';
import {NotKept} from '../kept';
import {WhyNotTaken} from '../lichess';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};
export type Followed = {readonly type: 'followed'; readonly soFar: SoFar};
export type OutMove = {readonly move: Move; readonly after: readonly Move[]};
export type NotPlayed = {readonly type: 'notPlayed'; readonly out: OutMove; readonly why: WhyNotTaken};
export type Resigning = {readonly type: 'resigning'};
export type NotResigned = {readonly type: 'notResigned'; readonly why: WhyNotTaken};

export type TimePassed = {readonly type: 'timePassed'; readonly at: number};
export type PageLeft = {readonly type: 'pageLeft'; readonly at: number};
export type PageHidden = {readonly type: 'pageHidden'; readonly at: number};
export type ClockResumed = {readonly type: 'clockResumed'; readonly at: number};
export type TimeTold = {readonly type: 'timeTold'; readonly left: TimeLeft; readonly at: number};

export const openGameChange = {
  keepingTold: (notKept?: NotKept): KeepingTold => ({type: 'keepingTold', notKept}),
  followed: (soFar: SoFar): Followed => ({type: 'followed', soFar}),
  notPlayed: (out: OutMove, why: WhyNotTaken): NotPlayed => ({type: 'notPlayed', out, why}),
  resigning: (): Resigning => ({type: 'resigning'}),
  notResigned: (why: WhyNotTaken): NotResigned => ({type: 'notResigned', why}),
  timePassed: (at: number): TimePassed => ({type: 'timePassed', at}),
  pageLeft: (at: number): PageLeft => ({type: 'pageLeft', at}),
  pageHidden: (at: number): PageHidden => ({type: 'pageHidden', at}),
  clockResumed: (at: number): ClockResumed => ({type: 'clockResumed', at}),
  timeTold: (left: TimeLeft, at: number): TimeTold => ({type: 'timeTold', left, at})
};
