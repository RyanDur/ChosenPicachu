import {timeZones} from '../timeZones';

describe('the time zone a name stands for', () => {
  test('should be the zone the browser knows by that name', () => {
    expect(timeZones.usable('Asia/Kathmandu')).toBe('Asia/Kathmandu');
  });

  test('should be UTC when the browser refuses the name', () => {
    expect(timeZones.usable('Etc/Unknown')).toBe('UTC');
  });

  test('should be UTC when a name the browser refuses ends like an offset', () => {
    expect(timeZones.usable('Nowhere+05:00')).toBe('UTC');
  });
});
