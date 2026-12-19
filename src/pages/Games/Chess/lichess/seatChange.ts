type Answered = {readonly type: 'answered'; readonly search: string};
type Asking = {readonly type: 'asking'};
type Settled = {readonly type: 'settled'};
type Reread = {readonly type: 'reread'};

export type SeatChange = Answered | Asking | Settled | Reread;

export const seatChange = {
  answered: (search: string): Answered => ({type: 'answered', search}),
  asking: (): Asking => ({type: 'asking'}),
  settled: (): Settled => ({type: 'settled'}),
  reread: (): Reread => ({type: 'reread'})
};
