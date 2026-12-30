type PieceTimings = {
  readonly never: string;
  readonly once: string;
};

export const pieceTimings: PieceTimings = {
  never: 'Never runs. Types are checked before the script runs, and are gone when it does.',
  once: 'Runs once, when the page’s script starts.'
};
