import {createContext} from 'react';
import type {Workers} from '@transport';
import {emptyPage} from './emptyPage';

type ListenerMethod = {
  <EventName extends keyof WindowEventMap>(type: EventName, listener: (event: WindowEventMap[EventName]) => void): void;
  (type: string, listener: EventListenerOrEventListenerObject): void;
};

type LayoutQuery = {
  readonly matches: boolean;
  readonly addEventListener: (type: 'change', listener: () => void) => void;
  readonly removeEventListener: (type: 'change', listener: () => void) => void;
};

export type SessionEntry = {readonly url: string | null; readonly index: number};

export type SessionEntries = {
  readonly entries: (this: SessionEntries) => readonly SessionEntry[];
  readonly currentEntry: SessionEntry | null;
};

export type Page = Pick<Window, 'dispatchEvent' | 'origin'> & {
  readonly addEventListener: ListenerMethod;
  readonly removeEventListener: ListenerMethod;
  readonly matchMedia: (query: string) => LayoutQuery;
  readonly document: Pick<Document, 'activeElement' | 'readyState' | 'visibilityState'>;
  readonly getComputedStyle: (element: Element) => Pick<CSSStyleDeclaration, 'getPropertyValue'>;
  readonly IntersectionObserver?: typeof IntersectionObserver;
  readonly history: Pick<History, 'scrollRestoration'>;
  readonly location: Pick<Location, 'search' | 'assign'>;
  readonly localStorage: Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;
  readonly sessionStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  readonly navigator: {
    readonly locks?: Pick<LockManager, 'request'>;
    readonly serviceWorker?: Workers;
    readonly clipboard?: Pick<Clipboard, 'writeText'>;
  };
  readonly navigation?: SessionEntries;
  readonly crypto: Pick<Crypto, 'getRandomValues'> & {readonly subtle?: Pick<SubtleCrypto, 'digest'>};
};

export const PageContext = createContext<Page>(emptyPage);
