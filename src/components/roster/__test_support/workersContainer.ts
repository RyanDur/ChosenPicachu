import {Workers} from '@transport';

export type WatchedWorkers = {
  readonly workers: Workers;
  readonly takeControl: () => void;
  readonly controlTaken: () => Promise<void>;
  readonly posted: () => readonly string[];
  readonly registered: () => number;
  readonly controlled: () => boolean;
};

type Container = {
  readonly controlled?: boolean;
  readonly registering?: Promise<unknown>;
};

export const workersContainer = (
  {controlled = false, registering = Promise.resolve({})}: Container = {}
): WatchedWorkers => {
  const events = new EventTarget();
  const taken = new Promise<void>(resolve => {
    events.addEventListener('controllerchange', () => resolve(), {once: true});
  });
  const posted: string[] = [];
  let registered = 0;
  let inControl = controlled;
  const workers = {
    controller: inControl ? {} : null,
    register: () => {
      registered += 1;
      return registering;
    },
    ready: Promise.resolve({active: {postMessage: (message: string) => posted.push(message)}}),
    addEventListener: events.addEventListener.bind(events)
  };
  return {
    workers,
    takeControl: () => {
      inControl = true;
      workers.controller = {};
      setTimeout(() => events.dispatchEvent(new Event('controllerchange')));
    },
    controlTaken: () => taken,
    posted: () => posted,
    registered: () => registered,
    controlled: () => inControl
  };
};
