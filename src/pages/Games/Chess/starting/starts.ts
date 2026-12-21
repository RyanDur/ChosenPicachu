import {Maybe, nothing, some} from '@ryandur/sand';
import {reducers} from '@components/store';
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

const reduce = reducers.from<Start, StartChange>({
  asked: (): Start => ({type: 'asking'}),
  opened: (_, {id}): Start => ({type: 'opened', id}),
  failed: (_, {why}): Start => ({type: 'failed', why})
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

const reasons: Record<WhyNotStarted, Maybe<string>> = {
  busy: some('Lichess is busy. Try again in a minute.'),
  silent: some('Lichess did not answer, so no game opened here. Try again in a minute.'),
  refused: some(couldNotStart),
  signInEnded: some(couldNotStart),
  signedOut: nothing()
};

const askingSaid = 'Asking Lichess for a game.';

const reasonFor = (why: WhyNotStarted): Maybe<string> => reasons[why];

const said = (start: Start): string => unions.someCaseOf(start, 'type', {
  asking: (): Maybe<string> => some(askingSaid),
  failed: ({why}): Maybe<string> => reasonFor(why)
}).mBind(heard => heard).orElse(keptWhere);

export const starts = {
  initial, reduce, asked, opened, failed, isAsking, whenOpened, askingSaid, reasonFor, said
};
