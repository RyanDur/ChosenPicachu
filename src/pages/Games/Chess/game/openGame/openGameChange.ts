import {actions} from '@components/store';
import {TimeLeft} from '@components/chess/clock';
import {Move, GameRecord} from '@components/chess';
import {GameActionFailure} from '@components/lichess';
import {NotKept} from '../../keptGames';
import {DrawAsked, DrawHeard} from '../draws';

export type KeepingTold = {readonly type: 'keepingTold'; readonly notKept?: NotKept};
export type Followed = {readonly type: 'followed'; readonly record: GameRecord; readonly offered?: DrawHeard['offered']};
export type OutMove = {readonly move: Move; readonly after: readonly Move[]};
type NotPlayed = {readonly type: 'notPlayed'; readonly out: OutMove; readonly why: GameActionFailure};
type ResignationChosen = {readonly type: 'resignationChosen'};
type NotResigned = {readonly type: 'notResigned'; readonly why: GameActionFailure};
type AskedAboutADraw = {readonly type: 'askedAboutADraw'; readonly asked: DrawAsked};
type DrawTaken = {readonly type: 'drawTaken'; readonly asked: DrawAsked};
export type DrawNotTaken = {readonly type: 'drawNotTaken'; readonly asked: DrawAsked; readonly why: GameActionFailure};
type DrawUnheard = {readonly type: 'drawUnheard'};

type TimePassed = {readonly type: 'timePassed'; readonly at: number};
type PageLeft = {readonly type: 'pageLeft'; readonly at: number};
type PageHidden = {readonly type: 'pageHidden'; readonly at: number};
type ClockResumed = {readonly type: 'clockResumed'; readonly at: number};
type TimeTold = {readonly type: 'timeTold'; readonly left: TimeLeft; readonly at: number};

export type OpenGameChange =
  | KeepingTold | Followed | NotPlayed | ResignationChosen | NotResigned
  | AskedAboutADraw | DrawTaken | DrawNotTaken | DrawUnheard
  | TimePassed | PageLeft | PageHidden | ClockResumed | TimeTold;

const change = actions.creatorsOf<OpenGameChange>();

export const openGameChange = {
  keepingTold: change('keepingTold'),
  followed: change('followed'),
  notPlayed: change('notPlayed'),
  resignationChosen: change('resignationChosen'),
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
