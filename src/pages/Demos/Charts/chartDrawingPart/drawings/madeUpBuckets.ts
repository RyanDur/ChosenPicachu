export type MadeUpBucket = {
  open: number;
  high: number;
  low: number;
  close: number;
  bought: number;
  sold: number;
};

export const madeUpBuckets: readonly MadeUpBucket[] = [
  {open: 100, high: 104, low: 99, close: 103, bought: 6, sold: 3},
  {open: 103, high: 105, low: 100, close: 101, bought: 2, sold: 5},
  {open: 101, high: 107, low: 101, close: 106, bought: 8, sold: 2},
  {open: 106, high: 106, low: 103, close: 104, bought: 3, sold: 4},
  {open: 104, high: 104, low: 97, close: 98, bought: 2, sold: 9},
  {open: 98, high: 103, low: 98, close: 102, bought: 7, sold: 3},
  {open: 102, high: 110, low: 102, close: 109, bought: 9, sold: 2}
];
