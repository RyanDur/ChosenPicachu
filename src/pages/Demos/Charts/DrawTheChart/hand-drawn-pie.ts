import {pieShapes, SideWedge} from '../Pie';
import {SideTotals} from '../tally';
import {MadeUpBucket, madeUpBuckets} from './made-up-buckets';

export type PieDrawing = {
  buckets: readonly MadeUpBucket[];
  totals: SideTotals;
  cut: readonly SideWedge[];
  percents: readonly number[];
};

const added = (totals: SideTotals, {bought, sold}: MadeUpBucket): SideTotals =>
  ({bought: totals.bought + bought, sold: totals.sold + sold});

const ofBuckets = (count: number): PieDrawing => {
  const buckets = madeUpBuckets.slice(0, count);
  const totals = buckets.reduce(added, {bought: 0, sold: 0});
  const cut = pieShapes.sideWedges(totals);
  return {buckets, totals, cut, percents: pieShapes.wholePercents(cut)};
};

export const handDrawnPie = {ofBuckets};
