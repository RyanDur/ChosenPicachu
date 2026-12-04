import {Maybe, maybe, not, nothing} from '@ryandur/sand';

type Start = {readonly on: string} | 'outside';

export type EventsSent = {
  readonly started?: Start;
  readonly over?: {readonly on: string; readonly times: number};
  readonly droppedOn?: string;
  readonly ended: boolean;
};

const none: EventsSent = {ended: false};

const fromOutside: EventsSent = {started: 'outside', ended: false};

const startedOn = (item: string): EventsSent => ({started: {on: item}, ended: false});

const underWay = ({started, droppedOn: dropped, ended: isEnded}: EventsSent): boolean => maybe(started)
  .map(start => not(isEnded) && (start !== 'outside' || maybe(dropped).map(() => false).orElse(true)))
  .orElse(false);

const going = (sent: EventsSent): EventsSent => underWay(sent) ? sent : fromOutside;

const overOn = (sent: EventsSent, item: string): EventsSent => {
  const now = going(sent);
  return {...now, over: {on: item, times: now.over?.on === item ? now.over.times + 1 : 1}};
};

const droppedOn = (sent: EventsSent, item: string): EventsSent => ({...going(sent), droppedOn: item});

const ended = (sent: EventsSent): EventsSent => ({...sent, ended: true});

const leftTheList = (sent: EventsSent): EventsSent => sent.started === 'outside' ? ended(sent) : sent;

const eventsOf = ({over, droppedOn: dropped}: EventsSent): string[] => [
  ...maybe(over).map(({on, times}) => [`dragover on ${on} ×${times}`]).orElse([]),
  ...maybe(dropped).map(on => [`drop on ${on}`]).orElse([])
];

const endOf = ({droppedOn: dropped, ended: isEnded}: EventsSent): string[] =>
  isEnded ? [`dragend${maybe(dropped).map(() => '').orElse(', with no drop')}`] : [];

const toldOf = (sent: EventsSent): string => maybe(sent.started)
  .map(start => start === 'outside'
    ? `from outside the list: ${eventsOf(sent).join(' → ')}`
    : [`dragstart on ${start.on}`, ...eventsOf(sent), ...endOf(sent)].join(' → '))
  .orElse('none yet');

const itemHeld = ({started, ended: isEnded}: EventsSent): Maybe<string> =>
  maybe(started).mBind(start => start !== 'outside' && not(isEnded) ? maybe(start.on) : nothing());

const anItemIsHeld = (sent: EventsSent): boolean => itemHeld(sent).map(() => true).orElse(false);

export const eventsSent = {none, startedOn, overOn, droppedOn, ended, leftTheList, itemHeld, anItemIsHeld, toldOf};
