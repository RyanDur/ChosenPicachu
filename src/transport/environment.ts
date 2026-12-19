import {unconfigured} from './unconfigured';

export type Workers = {
  readonly controller: object | null;
  readonly register: (script: string) => Promise<unknown>;
  readonly ready: Promise<{readonly active: {readonly postMessage: (message: string) => void} | null}>;
  readonly addEventListener: (type: 'controllerchange', listener: () => void, options: AddEventListenerOptions) => void;
};

export type SessionEntry = {readonly url: string | null; readonly index: number};

export type SessionEntries = {
  readonly entries: (this: SessionEntries) => readonly SessionEntry[];
  readonly currentEntry: SessionEntry | null;
  readonly addEventListener: (type: 'currententrychange', listener: () => void) => void;
  readonly removeEventListener: (type: 'currententrychange', listener: () => void) => void;
};

export type Environment = {
  readonly tradeFeed: string;
  readonly tradeProduct: string;
  readonly tradeHistory: string;
  readonly aicDomain: string;
  readonly aicPictures: string;
  readonly harvardDomain: string;
  readonly harvardAPIKey: string;
  readonly vamDomain: string;
  readonly vamPictures: string;
  readonly clevelandDomain: string;
  readonly usersDomain: string;
  readonly lichessDomain: string;
  readonly feedbackToken: string;
  readonly feedbackEndpoint: string;
  readonly workers?: Workers;
  readonly origin?: string;
  readonly clipboard?: {readonly writeText: (text: string) => Promise<void>};
  readonly navigation?: SessionEntries;
};

declare global {
  const __BUILT_ENVIRONMENT__: Environment;

  // augmenting Window only works through interface merging — a type alias cannot merge
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface Window {
    __environment?: Environment;
  }
}

// the build pre-renders the pages in Node, where there is no env.js
export const environment: Environment = import.meta.env.SSR
  ? __BUILT_ENVIRONMENT__
  : {
    ...window.__environment ?? unconfigured,
    workers: navigator.serviceWorker,
    origin: window.location.origin,
    clipboard: navigator.clipboard,
    navigation: window.navigation
  };
