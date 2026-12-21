import {actions} from '@components/store';
import {TimeLeft} from '../clock';
import {Move, SoFar} from '../model';
import {NotKept} from '../kept';
import {WhyNotTaken} from '../lichess';
import {DrawAsked, DrawHeard} from './draws';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};
export type Followed = {readonly type: 'followed'; readonly soFar: SoFar; readonly offered?: DrawHeard['offered']};
export type OutMove = {readonly move: Move; readonly after: readonly Move[]};
export type NotPlayed = {readonly type: 'notPlayed'; readonly out: OutMove; readonly why: WhyNotTaken};
export type Resigning = {readonly type: 'resigning'};
export type NotResigned = {readonly type: 'notResigned'; readonly why: WhyNotTaken};
export type AskedAboutADraw = {readonly type: 'askedAboutADraw'; readonly asked: DrawAsked};
export type DrawTaken = {readonly type: 'drawTaken'; readonly asked: DrawAsked};
export type DrawNotTaken = {readonly type: 'drawNotTaken'; readonly asked: DrawAsked; readonly why: WhyNotTaken};
export type DrawUnheard = {readonly type: 'drawUnheard'};

export type TimePassed = {readonly type: 'timePassed'; readonly at: number};
export type PageLeft = {readonly type: 'pageLeft'; readonly at: number};
export type PageHidden = {readonly type: 'pageHidden'; readonly at: number};
export type ClockResumed = {readonly type: 'clockResumed'; readonly at: number};
export type TimeTold = {readonly type: 'timeTold'; readonly left: TimeLeft; readonly at: number};

export type OpenGameChange =
  | KeepingTold | Followed | NotPlayed | Resigning | NotResigned
  | AskedAboutADraw | DrawTaken | DrawNotTaken | DrawUnheard
  | TimePassed | PageLeft | PageHidden | ClockResumed | TimeTold;

const change = actions.creatorsOf<OpenGameChange>();

export const openGameChange = {
  keepingTold: change('keepingTold'),
  followed: change('followed'),
  notPlayed: change('notPlayed'),
  resigning: change('resigning'),
  notResigned: change('notResigned'),
  askedAboutADraw: change('askedAboutADraw'),
  drawTaken: change('drawTaken'),
  drawNotTaken: change('drawNotTaken'),
  drawUnheard: change('drawUnheard'),
  timePassed: change('timePassed'),
  pageLeft: change('pageLeft'),
  pageHidden: change('pageHidden'),
  clockResumed: change('clockResumed'),
  timeTold: change('timeTold')
};
