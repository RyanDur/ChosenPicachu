import {unions} from '@components/unions';
import {WhyNotStarted} from '../lichess';

export type Start =
  | {readonly type: 'ready'}
  | {readonly type: 'asking'}
  | {readonly type: 'started'; readonly id: string}
  | {readonly type: 'notStarted'; readonly why: WhyNotStarted};

export type StartChange =
  | {readonly type: 'asked'}
  | {readonly type: 'started'; readonly id: string}
  | {readonly type: 'notStarted'; readonly why: WhyNotStarted};

const initial: Start = {type: 'ready'};

const reduce = (_: Start, change: StartChange): Start => unions.caseOf(change, 'type', {
  asked: (): Start => ({type: 'asking'}),
  started: ({id}): Start => ({type: 'started', id}),
  notStarted: ({why}): Start => ({type: 'notStarted', why})
});

const asked = (): StartChange => ({type: 'asked'});
const started = (id: string): StartChange => ({type: 'started', id});
const notStarted = (why: WhyNotStarted): StartChange => ({type: 'notStarted', why});

const isAsking = ({type}: Start): boolean => type === 'asking';

const whenStarted = (start: Start, opens: (id: string) => void): void => {
  unions.someCaseOf(start, 'type', {started: ({id}): void => opens(id)});
};

const keptWhere = 'The game is kept in this browser and on Lichess.';

const couldNotStart = 'Lichess could not start the game. Try again in a minute.';

const reasons: Record<WhyNotStarted, string> = {
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer, so no game opened here. Try again in a minute.',
  refused: couldNotStart,
  signedOut: keptWhere,
  signInEnded: couldNotStart
};

const said = (start: Start): string =>
  unions.someCaseOf(start, 'type', {notStarted: ({why}): string => reasons[why]})
    .orElse(keptWhere);

export const starts = {initial, reduce, asked, started, notStarted, isAsking, whenStarted, said};
