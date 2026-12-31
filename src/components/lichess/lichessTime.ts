export type LichessTime = {
  readonly now: () => number;
  readonly after: (milliseconds: number, run: () => void) => () => void;
};
