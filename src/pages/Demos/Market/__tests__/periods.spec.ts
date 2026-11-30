import {millisecondsInHour, millisecondsInMinute} from 'date-fns/constants';
import {Period} from '../Period';
import {periods} from '../periods';

const minutesFrom = (count: number, from: number): {openedAt: number}[] =>
  Array.from({length: count}, (_, index) => ({openedAt: from + index * millisecondsInMinute}));

describe('the last of a period', () => {
  test('holds nothing when there are no buckets', () => {
    expect(periods.lastOf(Period.hour, [])).toEqual([]);
  });

  test('keeps the buckets that opened within the period of the newest', () => {
    const kept = periods.lastOf(Period.hour, minutesFrom(70, 0));

    expect(kept).toHaveLength(60);
    expect(kept[0]).toEqual({openedAt: 10 * millisecondsInMinute});
  });

  test('leaves behind the buckets from before a gap', () => {
    const beforeTheGap = minutesFrom(30, 0);
    const afterTheGap = minutesFrom(30, 8 * millisecondsInHour);

    expect(periods.lastOf(Period.hour, [...beforeTheGap, ...afterTheGap])).toEqual(afterTheGap);
  });
});
