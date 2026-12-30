export type Workers = {
  readonly controller: object | null;
  readonly register: (script: string) => Promise<unknown>;
  readonly ready: Promise<{readonly active: {readonly postMessage: (message: string) => void} | null}>;
  readonly addEventListener: (type: 'controllerchange', listener: () => void, options: AddEventListenerOptions) => void;
};
