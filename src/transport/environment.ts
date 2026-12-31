import {emptyEnvironment} from './emptyEnvironment';

export type Environment = Readonly<Record<keyof typeof emptyEnvironment, string>>;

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
  : window.__environment ?? emptyEnvironment;
