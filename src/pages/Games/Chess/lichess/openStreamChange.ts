type LineHeard = {readonly type: 'lineHeard'};
type Settled = {readonly type: 'settled'};
type Dropped = {readonly type: 'dropped'};
type Finished = {readonly type: 'finished'};

export type OpenStreamChange = LineHeard | Settled | Dropped | Finished;

export const openStreamChange = {
  lineHeard: (): LineHeard => ({type: 'lineHeard'}),
  settled: (): Settled => ({type: 'settled'}),
  dropped: (): Dropped => ({type: 'dropped'}),
  finished: (): Finished => ({type: 'finished'})
};
