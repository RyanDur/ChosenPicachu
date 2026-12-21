import {actions} from '@components/store';
import {ArrangementAction} from '@components/DragSortableTable/model';
import {Trade} from './coinbase';
import {Candle} from './candles';
import {Period} from './Period';

export type MarketAction =
  | ArrangementAction
  | {readonly type: 'feedRequested'}
  | {readonly type: 'feedReleased'}
  | {readonly type: 'feedOpened'}
  | {readonly type: 'feedFailed'}
  | {readonly type: 'tradesArrived'; readonly trades: readonly Trade[]}
  | {readonly type: 'historyArrived'; readonly trades: readonly Trade[]}
  | {readonly type: 'historyRefused'}
  | {readonly type: 'historyUnasked'}
  | {readonly type: 'candlesAsked'; readonly period: Period}
  | {readonly type: 'candlesArrived'; readonly period: Period; readonly candles: readonly Candle[]}
  | {readonly type: 'candlesRefused'; readonly period: Period};

const action = actions.creatorsOf<MarketAction>();

export const marketActions = {
  feedRequested: action('feedRequested'),
  feedReleased: action('feedReleased'),
  feedOpened: action('feedOpened'),
  feedFailed: action('feedFailed'),
  tradesArrived: action('tradesArrived'),
  historyArrived: action('historyArrived'),
  historyRefused: action('historyRefused'),
  historyUnasked: action('historyUnasked'),
  candlesAsked: action('candlesAsked'),
  candlesArrived: action('candlesArrived'),
  candlesRefused: action('candlesRefused')
};
