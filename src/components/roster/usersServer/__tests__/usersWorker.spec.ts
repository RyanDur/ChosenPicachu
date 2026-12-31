import {nothing, some} from '@ryandur/sand';
import {steppedClock} from '@__test_support/steppedClock';
import {waitFor} from '@testing-library/react';
import {usersServer} from '../usersServer';
import {usersWorker} from '../usersWorker';
import {workersContainer} from '../../__test_support';

const heard = () => {
  const outcomes: string[] = [];
  return {
    handlers: {reached: () => outcomes.push('reached'), unreachable: () => outcomes.push('unreachable')},
    outcomes: () => outcomes
  };
};

describe('reaching the users server', () => {
  test('a page without service workers cannot reach the server, which only a worker serves', () => {
    const {clock} = steppedClock();
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: nothing(), after: clock.after}, handlers);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a page the server already controls reaches it at once, without registering it again', () => {
    const {clock} = steppedClock();
    const container = workersContainer({controlled: true});
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);

    expect(outcomes()).toEqual(['reached']);
    expect(container.registered()).toBe(0);
  });

  test('a server registered but not yet in control is asked to claim the page', async () => {
    const {clock} = steppedClock();
    const container = workersContainer();

    usersWorker.reach({workers: some(container.workers), after: clock.after}, heard().handlers);

    await waitFor(() => expect(container.posted()).toEqual([usersServer.loadedUncontrolled]));
  });

  test('a page the server takes control of within the wait reaches it, and only that', async () => {
    const {clock, passes} = steppedClock();
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    await waitFor(() => expect(container.posted()).toEqual([usersServer.loadedUncontrolled]));
    await passes(3000);

    container.takeControl();
    await waitFor(() => expect(outcomes()).toEqual(['reached']));
    await passes(10_000);

    expect(outcomes()).toEqual(['reached']);
  });

  test('a page the server never takes control of finds it unreachable after ten seconds', async () => {
    const {clock, passes} = steppedClock();
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    await waitFor(() => expect(container.posted()).toEqual([usersServer.loadedUncontrolled]));
    await passes(9999);
    expect(outcomes()).toEqual([]);

    await passes(1);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a server that takes control after the wait is still reached', async () => {
    const {clock, passes} = steppedClock();
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    await passes(12_000);

    container.takeControl();

    await waitFor(() => expect(outcomes()).toEqual(['unreachable', 'reached']));
  });

  test('a server that cannot be registered is unreachable, once', async () => {
    const {clock, passes} = steppedClock();
    const container = workersContainer({registering: Promise.reject(new Error('refused'))});
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    await waitFor(() => expect(outcomes()).toEqual(['unreachable']));
    await passes(10_000);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a server whose registering fails after the wait is unreachable, once', async () => {
    const {clock, passes} = steppedClock();
    const failsLate = new Promise((_, reject) => clock.after(12_000, () => reject(new Error('refused'))));
    const container = workersContainer({registering: failsLate});
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    await passes(12_000);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a server whose registering never answers is unreachable after ten seconds', async () => {
    const {clock, passes} = steppedClock();
    const container = workersContainer({registering: new Promise(() => undefined)});
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    await passes(9999);
    expect(outcomes()).toEqual([]);

    await passes(1);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a wait that is stopped reports nothing', async () => {
    const {clock, passes} = steppedClock();
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    const stop = usersWorker.reach({workers: some(container.workers), after: clock.after}, handlers);
    const controlChanged = new Promise<void>(resolve => {
      container.workers.addEventListener('controllerchange', () => resolve(), {once: true});
    });

    stop();
    container.takeControl();
    await controlChanged;
    await passes(10_000);

    expect(outcomes()).toEqual([]);
  });
});
