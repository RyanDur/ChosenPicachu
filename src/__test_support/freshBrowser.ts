import {waitFor} from '@testing-library/react';
import {not} from '@ryandur/sand';
import {store} from '@components/store';
import {type Page, phoneQuery} from '@page/pageWindow';
import {workersContainer} from '@components/roster/__test_support/workersContainer';
import {type BrowserStorage, browserStorage} from './browserStorage';
import {type TabAddress, tabAddress} from './tabAddress';
import {type TabFocus, tabFocus} from './tabFocus';
import {tabListeners} from './tabListeners';

type Layout = 'phone' | 'desktop';

type SentMessage = {readonly from: Window; readonly saying: unknown; readonly origin?: string};

type ReaderMoves = Omit<TabAddress, 'location'> & Pick<TabFocus, 'losesReaderToAnotherWindow'>;

export type Tab = Page & ReaderMoves & Readonly<Record<'sessionStorage', Page['localStorage']>> & {
  readonly goesThroughHistoryTo: (at: string) => void;
  readonly turnsInto: (layout: Layout) => void;
  readonly changesSize: () => Promise<void>;
  readonly isSent: (message: SentMessage) => Promise<void>;
  readonly listenersFor: (type: string) => number;
  readonly listenersInAll: () => number;
  readonly isLeftForAnotherPage: () => Promise<void>;
  readonly isBackAsItWasLeft: () => Promise<void>;
};

export type FreshBrowser = Omit<BrowserStorage, 'opened'> & {
  readonly tab: () => Tab;
  readonly blocksStorage: () => void;
  readonly allowsStorageAgain: () => void;
};

type Offered = Partial<Pick<Page, 'origin' | 'navigator' | 'navigation'>>;

export const freshBrowser = ({
  origin = window.origin,
  navigator = {serviceWorker: workersContainer({controlled: true}).workers},
  navigation
}: Offered = {}): FreshBrowser => {
  const kept = browserStorage();
  const blocking = store<boolean, boolean>({slice: {initial: false, reduce: (_, next) => next}});
  const away = store<readonly symbol[], readonly symbol[]>({slice: {initial: [], reduce: (_, next) => next}});
  const listeners = tabListeners();

  return {
    loses: kept.loses,
    fillsUp: kept.fillsUp,
    hasRoomAgain: kept.hasRoomAgain,
    blocksStorage: () => blocking.dispatch(true),
    allowsStorageAgain: () => blocking.dispatch(false),
    tab: () => {
      const tab = Symbol('tab');
      const ownListeners = listeners.on(tab);
      const address = tabAddress(origin);
      const focus = tabFocus();
      const layout = store<Layout, Layout>({slice: {initial: 'desktop', reduce: (_, next) => next}});
      // Safari and Firefox never tell a page of what was written while the reader was away from it
      const keptHere = kept.opened({
        tells: written => {
          const missing = away.state;
          queueMicrotask(() => listeners.tells(
            other => other !== tab && not(missing.includes(other)), new StorageEvent('storage', written)
          ));
        }
      });
      const tellsThisTab = (event: Event): void => queueMicrotask(() => ownListeners.tells(event));
      return {
        turnsInto: next => {
          layout.dispatch(next);
          tellsThisTab(new Event('change'));
        },
        changesSize: async () => {
          await Promise.resolve();
          ownListeners.tells(new Event('resize'));
        },
        isSent: async ({from, saying, origin: sentFrom = origin}) => {
          await Promise.resolve();
          ownListeners.tells(new MessageEvent('message', {source: from, origin: sentFrom, data: saying}));
        },
        matchMedia: query => ({
          get matches() {
            return query === phoneQuery && layout.state === 'phone';
          },
          addEventListener: ownListeners.addEventListener,
          removeEventListener: ownListeners.removeEventListener
        }),
        listenersFor: ownListeners.countFor,
        listenersInAll: ownListeners.countInAll,
        arrivesAt: address.arrivesAt,
        cameThrough: address.cameThrough,
        wentTo: address.wentTo,
        goesThroughHistoryTo: at => {
          address.arrivesAt(at);
          tellsThisTab(new PopStateEvent('popstate'));
        },
        origin,
        losesReaderToAnotherWindow: focus.losesReaderToAnotherWindow,
        isLeftForAnotherPage: () => {
          queueMicrotask(() => {
            ownListeners.tells(new PageTransitionEvent('pagehide', {persisted: true}));
            away.dispatch([...away.state, tab]);
          });
          return waitFor(() => expect(away.state).toContain(tab));
        },
        isBackAsItWasLeft: () => {
          queueMicrotask(() => {
            away.dispatch(away.state.filter(other => other !== tab));
            ownListeners.tells(new PageTransitionEvent('pageshow', {persisted: true}));
          });
          return waitFor(() => expect(away.state).not.toContain(tab));
        },
        document: {
          get activeElement() {
            return focus.activeElement();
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
        location: address.location,
        get localStorage() {
          if (blocking.state) throw new DOMException('The operation is insecure.', 'SecurityError');
          return keptHere;
        },
        sessionStorage: browserStorage().opened(),
        addEventListener: ownListeners.addEventListener,
        removeEventListener: ownListeners.removeEventListener,
        dispatchEvent: event => {
          ownListeners.tells(event);
          return true;
        }
      };
    }
  };
};
