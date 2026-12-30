import {pieShapes, SideWedge} from '../../Pie';
import {SideTotals} from '../../tally';
import {MadeUpBucket, madeUpBuckets} from './madeUpBuckets';

export type PieDrawing = {
  totals: SideTotals;
  cut: readonly SideWedge[];
  percents: readonly number[];
};

const added = (totals: SideTotals, {bought, sold}: MadeUpBucket): SideTotals =>
  ({bought: totals.bought + bought, sold: totals.sold + sold});

const ofTotals = (totals: SideTotals): PieDrawing => {
  const cut = pieShapes.sideWedges(totals);
  return {totals, cut, percents: pieShapes.wholePercents(cut)};
};

const ofBuckets = (count: number): PieDrawing =>
  ofTotals(madeUpBuckets.slice(0, count).reduce(added, {bought: 0, sold: 0}));

export const handDrawnPie = {ofTotals, ofBuckets};
