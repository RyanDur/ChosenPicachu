import {browserClock} from '../browserClock';
import {pageTime} from '../pageTime';

const inChicago = (moment: string) =>
  pageTime.from({clock: {...browserClock, now: () => Date.parse(moment)}, timeZone: 'America/Chicago'});

describe('the page’s time', () => {
  test('should have today be the day it is in the reader’s zone', () => {
    expect(inChicago('2026-12-20T03:00:00Z').today()).toBe('2026-12-19');
  });

  test('should be in UTC when the browser can’t tell its zone', () => {
    expect(pageTime.from({clock: browserClock, timeZone: 'Etc/Unknown'}).timeZone).toBe('UTC');
  });
});
