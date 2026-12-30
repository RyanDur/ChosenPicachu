import {waitFor} from '@testing-library/react';
import {onTestFinished} from 'vitest';
import {maybe, not} from '@ryandur/sand';
import {store} from '@components/store';
import {type Page, phoneQuery} from '@page/pageWindow';
import {workersContainer} from '@components/roster/__test_support/workersContainer';

type Layout = 'phone' | 'desktop';

export type Tab = Page & Readonly<Record<'sessionStorage', Page['localStorage']>> & {
  readonly arrivesAt: (address: string) => void;
  readonly cameThrough: () => readonly string[];
  readonly wentTo: () => readonly string[];
  readonly goesThroughHistoryTo: (at: string) => void;
  readonly turnsInto: (layout: Layout) => void;
  readonly changesSize: () => Promise<void>;
  readonly listenersFor: (type: string) => number;
  readonly listenersInAll: () => number;
  readonly losesReaderToAnotherWindow: () => void;
  readonly isLeftForAnotherPage: () => Promise<void>;
  readonly isBackAsItWasLeft: () => Promise<void>;
};

export type FreshBrowser = {
  readonly tab: () => Tab;
  readonly loses: (key: string) => void;
  readonly fillsUp: () => void;
  readonly hasRoomAgain: () => void;
  readonly blocksStorage: () => void;
  readonly allowsStorageAgain: () => void;
};

type Entries = ReadonlyMap<string, string>;

type TabListener = {
  readonly tab: symbol;
  readonly type: string;
  readonly listener: EventListenerOrEventListenerObject;
};

type Offered = Partial<Pick<Page, 'origin' | 'navigator' | 'navigation'>>;

type StorageChange = {readonly key: string; readonly oldValue: string | null; readonly newValue: string | null};

const room = 5_000_000;

const filler = 'filler';

const nothingKept = () => store<Entries, Entries>({slice: {initial: new Map(), reduce: (_, next) => next}});

type StoredEntries = ReturnType<typeof nothingKept>;

const taken = (entries: Entries): number =>
  [...entries].reduce((sum, [key, text]) => sum + key.length + text.length, 0);

const without = (entries: Entries, gone: string): Entries => new Map([...entries].filter(([key]) => key !== gone));

const holds = (kept: StoredEntries, key: string, text: string): void => {
  const next = new Map([...kept.state, [key, text]]);
  if (taken(next) > room) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
  kept.dispatch(next);
};

const storageOver = (
  kept: StoredEntries, tellsOf: (written: StorageChange) => void = () => undefined
): Page['localStorage'] => {
  const textAt = (key: string): string | null => maybe(kept.state.get(key)).orNull();
  const tellsWhatChanged = (key: string, write: () => void): void => {
    const oldValue = textAt(key);
    write();
    const newValue = textAt(key);
    if (oldValue !== newValue) tellsOf({key, oldValue, newValue});
  };
  return {
    get length() {
      return kept.state.size;
    },
    key: at => maybe([...kept.state.keys()][at]).orNull(),
    getItem: textAt,
    setItem: (key, text) => tellsWhatChanged(key, () => holds(kept, key, text)),
    removeItem: key => tellsWhatChanged(key, () => kept.dispatch(without(kept.state, key)))
  };
};

const isSameAs = (one: TabListener) => (other: TabListener): boolean =>
  one.tab === other.tab && one.type === other.type && one.listener === other.listener;

const leaves = (heard: readonly TabListener[], hearing: TabListener): readonly TabListener[] =>
  heard.filter(other => not(isSameAs(hearing)(other)));

const joins = (heard: readonly TabListener[], hearing: TabListener): readonly TabListener[] =>
  heard.some(isSameAs(hearing)) ? heard : [...heard, hearing];

const tells = (listener: EventListenerOrEventListenerObject, event: Event): void =>
  typeof listener === 'function' ? listener(event) : listener.handleEvent(event);

const focusEvents = ['focus', 'focusin', 'blur', 'focusout'];

const goesUnheard = (event: Event): void => event.stopImmediatePropagation();

const hearsNoFocusEvents = (): void => focusEvents.forEach(type => window.addEventListener(type, goesUnheard, true));

const hearsFocusEventsAgain = (): void =>
  focusEvents.forEach(type => window.removeEventListener(type, goesUnheard, true));

export const freshBrowser = ({
  origin = window.origin,
  navigator = {serviceWorker: workersContainer({controlled: true}).workers},
  navigation
}: Offered = {}): FreshBrowser => {
  const kept = nothingKept();
  const blocking = store<boolean, boolean>({slice: {initial: false, reduce: (_, next) => next}});
  const away = store<readonly symbol[], readonly symbol[]>({slice: {initial: [], reduce: (_, next) => next}});
  const heard = store<readonly TabListener[], readonly TabListener[]>({
    slice: {initial: [], reduce: (_, next) => next}
  });

  const tellsTabs = (hears: (tab: symbol) => boolean, event: Event): void => heard.state
    .filter(({tab, type}) => hears(tab) && type === event.type)
    .forEach(({listener}) => tells(listener, event));

  return {
    loses: key => kept.dispatch(without(kept.state, key)),
    fillsUp: () => {
      const others = without(kept.state, filler);
      const left = Math.max(0, room - taken(others) - filler.length);
      kept.dispatch(new Map([...others, [filler, 'x'.repeat(left)]]));
    },
    hasRoomAgain: () => kept.dispatch(without(kept.state, filler)),
    blocksStorage: () => blocking.dispatch(true),
    allowsStorageAgain: () => blocking.dispatch(false),
    tab: () => {
      const tab = Symbol('tab');
      const address = store<string, string>({slice: {initial: '/', reduce: (_, next) => next}});
      const trail = store<readonly string[], string>({
        slice: {initial: [], reduce: (past, next) => past[past.length - 1] === next ? past : [...past, next]}
      });
      const goesTo = (at: string): void => {
        address.dispatch(at);
        trail.dispatch(at);
      };
      const sentTo = store<readonly string[], string>({slice: {initial: [], reduce: (gone, next) => [...gone, next]}});
      const layout = store<Layout, Layout>({slice: {initial: 'desktop', reduce: (_, next) => next}});
      // Safari and Firefox never tell a page of what was written while the reader was away from it
      const keptHere = storageOver(kept, written => {
        const missing = away.state;
        queueMicrotask(() =>
          tellsTabs(other => other !== tab && not(missing.includes(other)), new StorageEvent('storage', written)));
      });
      const tellsThisTab = (event: Event): void => queueMicrotask(() => tellsTabs(itself => itself === tab, event));
      const heldWhileAway = store<Element | null, Element | null>({slice: {initial: null, reduce: (_, next) => next}});
      return {
        turnsInto: next => {
          layout.dispatch(next);
          tellsThisTab(new Event('change'));
        },
        changesSize: async () => {
          await Promise.resolve();
          tellsTabs(itself => itself === tab, new Event('resize'));
        },
        matchMedia: query => ({
          get matches() {
            return query === phoneQuery && layout.state === 'phone';
          },
          addEventListener: (type, listener) => heard.dispatch(joins(heard.state, {tab, type, listener})),
          removeEventListener: (type, listener) => heard.dispatch(leaves(heard.state, {tab, type, listener}))
        }),
        listenersFor: asked => heard.state.filter(hearing => hearing.tab === tab && hearing.type === asked).length,
        listenersInAll: () => heard.state.filter(hearing => hearing.tab === tab).length,
        arrivesAt: goesTo,
        cameThrough: () => trail.state,
        wentTo: () => sentTo.state,
        goesThroughHistoryTo: at => {
          goesTo(at);
          tellsThisTab(new PopStateEvent('popstate'));
        },
        origin,
        // a browser blurs what holds focus when the reader goes to another window, and its document still names it;
        // focus given while they are away moves with no event until they are back
        losesReaderToAnotherWindow: () => {
          const focused = window.document.activeElement;
          heldWhileAway.dispatch(focused);
          queueMicrotask(() => {
            if (focused instanceof HTMLElement) focused.blur();
            hearsNoFocusEvents();
          });
          onTestFinished(hearsFocusEventsAgain);
        },
        isLeftForAnotherPage: () => {
          queueMicrotask(() => {
            tellsTabs(itself => itself === tab, new PageTransitionEvent('pagehide', {persisted: true}));
            away.dispatch([...away.state, tab]);
          });
          return waitFor(() => expect(away.state).toContain(tab));
        },
        isBackAsItWasLeft: () => {
          queueMicrotask(() => {
            away.dispatch(away.state.filter(other => other !== tab));
            tellsTabs(itself => itself === tab, new PageTransitionEvent('pageshow', {persisted: true}));
          });
          return waitFor(() => expect(away.state).not.toContain(tab));
        },
        document: {
          get activeElement() {
            const focused = window.document.activeElement;
            return focused === window.document.body
              ? maybe(heldWhileAway.state).mBind(held => maybe(held.isConnected ? held : undefined)).orElse(focused)
              : focused;
          },
          get readyState() {
            return window.document.readyState;
          },
          get visibilityState() {
            return window.document.visibilityState;
          }
        },
        crypto: window.crypto,
        getComputedStyle: element => window.getComputedStyle(element),
        navigator,
        navigation,
        history: {scrollRestoration: 'auto'},
        location: {
          get search() {
            return new URL(address.state, origin).search;
          },
          assign: to => sentTo.dispatch(String(to))
        },
        get localStorage() {
          if (blocking.state) throw new DOMException('The operation is insecure.', 'SecurityError');
          return keptHere;
        },
        sessionStorage: storageOver(nothingKept()),
        addEventListener: (type: string, listener: EventListenerOrEventListenerObject) =>
          heard.dispatch(joins(heard.state, {tab, type, listener})),
        removeEventListener: (type: string, listener: EventListenerOrEventListenerObject) =>
          heard.dispatch(leaves(heard.state, {tab, type, listener})),
        dispatchEvent: event => {
          tellsTabs(itself => itself === tab, event);
          return true;
        }
      };
    }
  };
};
