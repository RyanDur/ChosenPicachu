import {nothing, some} from '@ryandur/sand';
import {heldClock} from '@__test_support/heldClock';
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
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('a page without service workers cannot reach the server, which only a worker serves', () => {
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: nothing(), after: heldClock.after}, handlers);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a page the server already controls reaches it at once, without registering it again', () => {
    const container = workersContainer({controlled: true});
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);

    expect(outcomes()).toEqual(['reached']);
    expect(container.registered()).toBe(0);
  });

  test('a server registered but not yet in control is asked to claim the page', async () => {
    const container = workersContainer();

    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, heard().handlers);
    await vi.advanceTimersByTimeAsync(0);

    expect(container.posted()).toEqual([usersServer.loadedUncontrolled]);
  });

  test('a page the server takes control of within the wait reaches it, and only that', async () => {
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);
    await vi.advanceTimersByTimeAsync(3000);

    container.takeControl();
    await vi.advanceTimersByTimeAsync(10_000);

    expect(outcomes()).toEqual(['reached']);
  });

  test('a page the server never takes control of finds it unreachable after ten seconds', async () => {
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);
    await vi.advanceTimersByTimeAsync(9999);
    expect(outcomes()).toEqual([]);

    await vi.advanceTimersByTimeAsync(1);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a server that takes control after the wait is still reached', async () => {
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);
    await vi.advanceTimersByTimeAsync(12_000);

    container.takeControl();
    await vi.advanceTimersByTimeAsync(0);

    expect(outcomes()).toEqual(['unreachable', 'reached']);
  });

  test('a server that cannot be registered is unreachable, once', async () => {
    const container = workersContainer({registering: Promise.reject(new Error('refused'))});
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);
    await vi.advanceTimersByTimeAsync(10_000);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a server whose registering fails after the wait is unreachable, once', async () => {
    const failsLate = new Promise((_, reject) => setTimeout(() => reject(new Error('refused')), 12_000));
    const container = workersContainer({registering: failsLate});
    const {handlers, outcomes} = heard();

    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);
    await vi.advanceTimersByTimeAsync(12_000);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a server whose registering never answers is unreachable after ten seconds', async () => {
    const container = workersContainer({registering: new Promise(() => undefined)});
    const {handlers, outcomes} = heard();
    usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);
    await vi.advanceTimersByTimeAsync(9999);
    expect(outcomes()).toEqual([]);

    await vi.advanceTimersByTimeAsync(1);

    expect(outcomes()).toEqual(['unreachable']);
  });

  test('a wait that is stopped reports nothing', async () => {
    const container = workersContainer();
    const {handlers, outcomes} = heard();
    const stop = usersWorker.reach({workers: some(container.workers), after: heldClock.after}, handlers);

    stop();
    container.takeControl();
    await vi.advanceTimersByTimeAsync(10_000);

    expect(outcomes()).toEqual([]);
  });
});
