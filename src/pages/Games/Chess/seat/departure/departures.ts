import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import type {DepartureFailure} from '@components/lichess/signIn';

export type Departure = {readonly type: 'notRefused'} | {readonly type: 'refused'; readonly why: DepartureFailure};

export type DepartureChange =
  | {readonly type: 'tried'}
  | {readonly type: 'refused'; readonly why: DepartureFailure}
  | {readonly type: 'closed'};

const initial: Departure = {type: 'notRefused'};

const reduce = reducers.from<Departure, DepartureChange>({
  tried: (): Departure => initial,
  refused: (_, {why}): Departure => ({type: 'refused', why}),
  closed: (): Departure => initial
});

const change = actions.creatorsOf<DepartureChange>();

const tried = change('tried');
const refused = change('refused');
const closed = change('closed');

const isRefused = ({type}: Departure): boolean => type === 'refused';

const said = (departure: Departure, reasons: Record<DepartureFailure, string>): string =>
  unions.someCaseOf(departure, {refused: ({why}): string => reasons[why]}).orElse('');

export const departures = {initial, reduce, tried, refused, closed, isRefused, said};
