import {reducers} from '@components/store';
import {unions} from '@components/unions';
import {WhyNotLeft} from '../roundTrip';

export type Leaving = {readonly type: 'notRefused'} | {readonly type: 'refused'; readonly why: WhyNotLeft};

export type LeavingChange =
  | {readonly type: 'tried'}
  | {readonly type: 'refused'; readonly why: WhyNotLeft}
  | {readonly type: 'closed'};

const initial: Leaving = {type: 'notRefused'};

const reduce = reducers.from<Leaving, LeavingChange>({
  tried: (): Leaving => initial,
  refused: (_, {why}): Leaving => ({type: 'refused', why}),
  closed: (): Leaving => initial
});

const tried = (): LeavingChange => ({type: 'tried'});
const refused = (why: WhyNotLeft): LeavingChange => ({type: 'refused', why});
const closed = (): LeavingChange => ({type: 'closed'});

const isRefused = ({type}: Leaving): boolean => type === 'refused';

const said = (leaving: Leaving, reasons: Record<WhyNotLeft, string>): string =>
  unions.someCaseOf(leaving, 'type', {refused: ({why}): string => reasons[why]}).orElse('');

export const leavings = {initial, reduce, tried, refused, closed, isRefused, said};
