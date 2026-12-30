import {browserClock} from '../browserClock';

describe('a wait on the browser’s clock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('should end once, when its time has passed', () => {
    const ended: string[] = [];
    browserClock.after(1000, () => ended.push('ended'));
    vi.advanceTimersByTime(999);
    expect(ended).toEqual([]);

    vi.advanceTimersByTime(5000);

    expect(ended).toEqual(['ended']);
  });

  test('should never end once it is stopped', () => {
    const ended: string[] = [];
    const stop = browserClock.after(1000, () => ended.push('ended'));

    stop();
    vi.advanceTimersByTime(5000);

    expect(ended).toEqual([]);
  });

  test('should end again each time its time passes, when it repeats', () => {
    const ended: string[] = [];
    browserClock.every(1000, () => ended.push('ended'));

    vi.advanceTimersByTime(3000);

    expect(ended).toEqual(['ended', 'ended', 'ended']);
  });

  test('should never end again once a repeating one is stopped', () => {
    const ended: string[] = [];
    const stop = browserClock.every(1000, () => ended.push('ended'));
    vi.advanceTimersByTime(1000);

    stop();
    vi.advanceTimersByTime(5000);

    expect(ended).toEqual(['ended']);
  });
});
