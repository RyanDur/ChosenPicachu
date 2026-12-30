import {shares} from './shares';
import {Maybe, nothing, some} from '@ryandur/sand';
import {Direction} from './sorting';
import {unions} from '@components/unions';

export type Report =
  | {readonly type: 'column'; readonly name: string; readonly landedAt: number; readonly outOf: number}
  | {readonly type: 'row'; readonly name: string; readonly landedAt: number; readonly outOf: number}
  | {readonly type: 'share'; readonly name: string; readonly share: number}
  | {readonly type: 'sort'; readonly name: string; readonly direction: Maybe<Direction>};

export type CurrentReport = {
  readonly report?: Report;
};

const move = (report: Report): string => unions.caseOf(report, {
  column: ({name, landedAt, outOf}): string => `${name} moved to column ${landedAt + 1} of ${outOf}`,
  row: ({name, landedAt, outOf}): string => `${name} moved to ${landedAt + 1} of ${outOf}`,
  share: ({name, share}): string => `${name} resized to ${shares.wholePercent(share)}%`,
  sort: ({name, direction}): string => direction.map(sorted => `${name} sorted ${sorted}`).orElse(`${name} sort reset`)
});

export type Landing = {readonly name: string; readonly order: readonly string[]};

const landing = (axis: 'column' | 'row', orderAtLift: readonly string[], held: string, {name, order}: Landing): Maybe<Report> => {
  const from = orderAtLift.indexOf(held);
  const to = order.indexOf(held);
  if (to === from || to < 0) {
    return nothing();
  }
  const report: Report = axis === 'column'
    ? {type: 'column', name, landedAt: to, outOf: order.length}
    : {type: 'row', name, landedAt: to, outOf: order.length};
  return some(report);
};

const spoken = (report: Maybe<Report>): string => report.map(move).orElse('');

export const tableReports = {
  move,
  landing,
  spoken
};
