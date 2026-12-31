import {not} from '@ryandur/sand';
import {store} from '@components/store';

type TabListener = {
  readonly tab: symbol;
  readonly type: string;
  readonly listener: EventListenerOrEventListenerObject;
};

type ListenerChange = (type: string, listener: EventListenerOrEventListenerObject) => void;

type TabListeners = {
  readonly tells: (hears: (tab: symbol) => boolean, event: Event) => void;
  readonly on: (tab: symbol) => {
    readonly addEventListener: ListenerChange;
    readonly removeEventListener: ListenerChange;
    readonly tells: (event: Event) => void;
    readonly countFor: (type: string) => number;
    readonly countInAll: () => number;
  };
};

const isSameAs = (one: TabListener) => (other: TabListener): boolean =>
  one.tab === other.tab && one.type === other.type && one.listener === other.listener;

const leaves = (heard: readonly TabListener[], hearing: TabListener): readonly TabListener[] =>
  heard.filter(other => not(isSameAs(hearing)(other)));

const joins = (heard: readonly TabListener[], hearing: TabListener): readonly TabListener[] =>
  heard.some(isSameAs(hearing)) ? heard : [...heard, hearing];

const tellsOne = (listener: EventListenerOrEventListenerObject, event: Event): void =>
  typeof listener === 'function' ? listener(event) : listener.handleEvent(event);

export const tabListeners = (): TabListeners => {
  const heard = store<readonly TabListener[], readonly TabListener[]>({
    slice: {initial: [], reduce: (_, next) => next}
  });

  const tells: TabListeners['tells'] = (hears, event) => heard.state
    .filter(({tab, type}) => hears(tab) && type === event.type)
    .forEach(({listener}) => tellsOne(listener, event));

  return {
    tells,
    on: tab => ({
      addEventListener: (type, listener) => heard.dispatch(joins(heard.state, {tab, type, listener})),
      removeEventListener: (type, listener) => heard.dispatch(leaves(heard.state, {tab, type, listener})),
      tells: event => tells(itself => itself === tab, event),
      countFor: type => heard.state.filter(hearing => hearing.tab === tab && hearing.type === type).length,
      countInAll: () => heard.state.filter(hearing => hearing.tab === tab).length
    })
  };
};
