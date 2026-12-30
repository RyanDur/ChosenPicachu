import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import type {DepartureFailure} from '@components/lichess/signIn';

export type Leaving = {readonly type: 'notRefused'} | {readonly type: 'refused'; readonly why: DepartureFailure};

export type LeavingChange =
  | {readonly type: 'tried'}
  | {readonly type: 'refused'; readonly why: DepartureFailure}
  | {readonly type: 'closed'};

const initial: Leaving = {type: 'notRefused'};

const reduce = reducers.from<Leaving, LeavingChange>({
  tried: (): Leaving => initial,
  refused: (_, {why}): Leaving => ({type: 'refused', why}),
  closed: (): Leaving => initial
});

const change = actions.creatorsOf<LeavingChange>();

const tried = change('tried');
const refused = change('refused');
const closed = change('closed');

const isRefused = ({type}: Leaving): boolean => type === 'refused';

const said = (leaving: Leaving, reasons: Record<DepartureFailure, string>): string =>
  unions.someCaseOf(leaving, {refused: ({why}): string => reasons[why]}).orElse('');

export const leavings = {initial, reduce, tried, refused, closed, isRefused, said};
