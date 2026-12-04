import {maybe} from '@ryandur/sand';

export type EventsSent = {
  readonly started?: string;
  readonly over?: {readonly on: string; readonly times: number};
  readonly droppedOn?: string;
  readonly ended: boolean;
};

const none: EventsSent = {ended: false};

const startedOn = (item: string): EventsSent => ({started: item, ended: false});

const overOn = (sent: EventsSent, item: string): EventsSent =>
  ({...sent, over: {on: item, times: sent.over?.on === item ? sent.over.times + 1 : 1}});

const droppedOn = (sent: EventsSent, item: string): EventsSent => ({...sent, droppedOn: item});

const ended = (sent: EventsSent): EventsSent => ({...sent, ended: true});

const toldOf = ({started, over, droppedOn: dropped, ended: isEnded}: EventsSent): string =>
  maybe(started).map(item => [
    `dragstart on ${item}`,
    maybe(over).map(({on, times}) => ` → dragover on ${on} ×${times}`).orElse(''),
    maybe(dropped).map(on => ` → drop on ${on}`).orElse(''),
    isEnded ? ` → dragend${maybe(dropped).map(() => '').orElse(', with no drop')}` : ''
  ].join('')).orElse('none yet');

export const eventsSent = {none, startedOn, overOn, droppedOn, ended, toldOf};
