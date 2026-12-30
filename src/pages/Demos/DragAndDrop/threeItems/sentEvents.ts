import {Maybe, maybe, not, nothing, some} from '@ryandur/sand';

type Lift = {readonly on: string; readonly pictureTaken: boolean};

type Start = Lift | 'outside';

export type SentEvents = {
  readonly started?: Start;
  readonly over?: {readonly on: string; readonly times: number};
  readonly droppedOn?: string;
  readonly ended: boolean;
};

const none: SentEvents = {ended: false};

const fromOutside: SentEvents = {started: 'outside', ended: false};

const startedOn = (item: string): SentEvents => ({started: {on: item, pictureTaken: false}, ended: false});

const underWay = ({started, droppedOn: dropped, ended: isEnded}: SentEvents): boolean => maybe(started)
  .map(start => not(isEnded) && (start !== 'outside' || maybe(dropped).map(() => false).orElse(true)))
  .orElse(false);

const going = (sent: SentEvents): SentEvents => underWay(sent) ? sent : fromOutside;

const overOn = (sent: SentEvents, item: string): SentEvents => {
  const now = going(sent);
  return {...now, over: {on: item, times: now.over?.on === item ? now.over.times + 1 : 1}};
};

const droppedOn = (sent: SentEvents, item: string): SentEvents => ({...going(sent), droppedOn: item});

const ended = (sent: SentEvents): SentEvents => ({...sent, ended: true});

const leftTheList = (sent: SentEvents): SentEvents => sent.started === 'outside' ? ended(sent) : sent;

const pictureTaken = (sent: SentEvents): SentEvents => maybe(sent.started)
  .map((start): SentEvents => start === 'outside' ? sent : {...sent, started: {...start, pictureTaken: true}})
  .orElse(sent);

const eventsOf = ({over, droppedOn: dropped}: SentEvents): string[] => [
  ...maybe(over).map(({on, times}) => [`dragover on ${on} ×${times}`]).orElse([]),
  ...maybe(dropped).map(on => [`drop on ${on}`]).orElse([])
];

const endOf = ({droppedOn: dropped, ended: isEnded}: SentEvents): string[] =>
  isEnded ? [`dragend${maybe(dropped).map(() => '').orElse(', with no drop')}`] : [];

const toldOf = (sent: SentEvents): string => maybe(sent.started)
  .map(start => start === 'outside'
    ? `from outside the list: ${eventsOf(sent).join(' → ')}`
    : [`dragstart on ${start.on}`, ...eventsOf(sent), ...endOf(sent)].join(' → '))
  .orElse('none yet');

const liftUnderWay = ({started, ended: isEnded}: SentEvents): Maybe<Lift> =>
  maybe(started).mBind(start => start !== 'outside' && not(isEnded) ? some(start) : nothing());

const itemHeld = (sent: SentEvents): Maybe<string> => liftUnderWay(sent).map(({on}) => on);

const itemPictured = (sent: SentEvents): Maybe<string> =>
  liftUnderWay(sent).mBind(({on, pictureTaken: taken}) => taken ? some(on) : nothing());

const anItemIsHeld = (sent: SentEvents): boolean => itemHeld(sent).map(() => true).orElse(false);

export const sentEvents = {
  none, startedOn, overOn, droppedOn, ended, leftTheList, pictureTaken, itemHeld, itemPictured, anItemIsHeld, toldOf
};
