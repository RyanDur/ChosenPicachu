import {Maybe, nothing, some} from '@ryandur/sand';
import {unions} from '@components/unions';
import {WhyNotStarted} from '../lichess';

export type Start =
  | {readonly type: 'ready'}
  | {readonly type: 'asking'}
  | {readonly type: 'opened'; readonly id: string}
  | {readonly type: 'failed'; readonly why: WhyNotStarted};

export type StartChange =
  | {readonly type: 'asked'}
  | {readonly type: 'opened'; readonly id: string}
  | {readonly type: 'failed'; readonly why: WhyNotStarted};

const initial: Start = {type: 'ready'};

const reduce = (_: Start, change: StartChange): Start => unions.caseOf(change, 'type', {
  asked: (): Start => ({type: 'asking'}),
  opened: ({id}): Start => ({type: 'opened', id}),
  failed: ({why}): Start => ({type: 'failed', why})
});

const asked = (): StartChange => ({type: 'asked'});
const opened = (id: string): StartChange => ({type: 'opened', id});
const failed = (why: WhyNotStarted): StartChange => ({type: 'failed', why});

const isAsking = ({type}: Start): boolean => type === 'asking';

const whenOpened = (start: Start, opens: (id: string) => void): void => {
  unions.someCaseOf(start, 'type', {opened: ({id}): void => opens(id)});
};

const keptWhere = 'The game is kept in this browser and on Lichess.';

const couldNotStart = 'Lichess could not start the game. Try again in a minute.';

const reasons: Record<Exclude<WhyNotStarted, 'signedOut'>, string> = {
  busy: 'Lichess is busy. Try again in a minute.',
  silent: 'Lichess did not answer, so no game opened here. Try again in a minute.',
  refused: couldNotStart,
  signInEnded: couldNotStart
};

const whyFailed = (start: Start): Maybe<string> =>
  unions.someCaseOf(start, 'type', {failed: ({why}): WhyNotStarted => why})
    .mBind(why => why === 'signedOut' ? nothing() : some(reasons[why]));

const said = (start: Start): string => whyFailed(start).orElse(keptWhere);

export const starts = {initial, reduce, asked, opened, failed, isAsking, whenOpened, whyFailed, said};
