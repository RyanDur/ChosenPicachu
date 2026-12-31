import {actions} from '@components/store';
import {TimeLeft} from '@components/chess/clock';
import {Move} from '@components/chess';
import {GameRecord} from '@components/chess/game';
import {GameActionFailure} from '@components/lichess';
import {KeepFailure} from '../../keptGames';
import {DrawRequest, DrawReport} from '../draws';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: KeepFailure};
export type Followed = {
  readonly type: 'followed'; readonly record: GameRecord; readonly offered?: DrawReport['offered'];
};
export type OutMove = {readonly move: Move; readonly after: readonly Move[]};
type NotPlayed = {readonly type: 'notPlayed'; readonly out: OutMove; readonly why: GameActionFailure};
type ResignationChosen = {readonly type: 'resignationChosen'};
type NotResigned = {readonly type: 'notResigned'; readonly why: GameActionFailure};
type DrawAsked = {readonly type: 'drawAsked'; readonly asked: DrawRequest};
type DrawTaken = {readonly type: 'drawTaken'; readonly asked: DrawRequest};
export type DrawNotTaken = {
  readonly type: 'drawNotTaken'; readonly asked: DrawRequest; readonly why: GameActionFailure;
};
type DrawUnheard = {readonly type: 'drawUnheard'};

type TimePassed = {readonly type: 'timePassed'; readonly at: number};
type ClockPaused = {readonly type: 'clockPaused'; readonly at: number};
type PageHidden = {readonly type: 'pageHidden'; readonly at: number};
type ClockResumed = {readonly type: 'clockResumed'; readonly at: number};
type TimeTold = {readonly type: 'timeTold'; readonly left: TimeLeft; readonly at: number};

export type OpenGameChange =
  | KeepingTold | Followed | NotPlayed | ResignationChosen | NotResigned
  | DrawAsked | DrawTaken | DrawNotTaken | DrawUnheard
  | TimePassed | ClockPaused | PageHidden | ClockResumed | TimeTold;

const change = actions.creatorsOf<OpenGameChange>();

export const openGameChange = {
  keepingTold: change('keepingTold'),
  followed: change('followed'),
  notPlayed: change('notPlayed'),
  resignationChosen: change('resignationChosen'),
  notResigned: change('notResigned'),
  drawAsked: change('drawAsked'),
  drawTaken: change('drawTaken'),
  drawNotTaken: change('drawNotTaken'),
  drawUnheard: change('drawUnheard'),
  timePassed: change('timePassed'),
  clockPaused: change('clockPaused'),
  pageHidden: change('pageHidden'),
  clockResumed: change('clockResumed'),
  timeTold: change('timeTold')
};
