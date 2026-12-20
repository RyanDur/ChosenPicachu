import {unions} from '@components/unions';
import {WhyNotLeft} from '../roundTrip';
import {signInNotKept} from '../signInNotKept';

export type Leaving = {readonly type: 'notRefused'} | {readonly type: 'refused'; readonly why: WhyNotLeft};

export type LeavingChange =
  | {readonly type: 'tried'}
  | {readonly type: 'refused'; readonly why: WhyNotLeft}
  | {readonly type: 'closed'};

const initial: Leaving = {type: 'notRefused'};

const reduce = (_: Leaving, change: LeavingChange): Leaving => unions.caseOf(change, 'type', {
  tried: (): Leaving => initial,
  refused: ({why}): Leaving => ({type: 'refused', why}),
  closed: (): Leaving => initial
});

const tried = (): LeavingChange => ({type: 'tried'});
const refused = (why: WhyNotLeft): LeavingChange => ({type: 'refused', why});
const closed = (): LeavingChange => ({type: 'closed'});

const isRefused = ({type}: Leaving): boolean => type === 'refused';

const reasons: Record<WhyNotLeft, string> = {
  ...signInNotKept,
  insecure: 'Signing in needs a secure page, one whose address starts with https.'
};

const said = (leaving: Leaving): string =>
  unions.someCaseOf(leaving, 'type', {refused: ({why}): string => reasons[why]}).orElse('');

export const leavings = {initial, reduce, tried, refused, closed, isRefused, said};
