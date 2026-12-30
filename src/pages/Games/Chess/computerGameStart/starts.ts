import {Maybe, nothing, some} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';
import {StartFailure} from '@components/lichess';

export type Start =
  | {readonly type: 'ready'}
  | {readonly type: 'asking'}
  | {readonly type: 'opened'; readonly id: string}
  | {readonly type: 'failed'; readonly why: StartFailure};

export type StartChange =
  | {readonly type: 'asked'}
  | {readonly type: 'opened'; readonly id: string}
  | {readonly type: 'failed'; readonly why: StartFailure};

const initial: Start = {type: 'ready'};

const reduce = reducers.from<Start, StartChange>({
  asked: (): Start => ({type: 'asking'}),
  opened: (_, {id}): Start => ({type: 'opened', id}),
  failed: (_, {why}): Start => ({type: 'failed', why})
});

const change = actions.creatorsOf<StartChange>();

const asked = change('asked');
const opened = change('opened');
const failed = change('failed');

const isAsking = ({type}: Start): boolean => type === 'asking';

const whenOpened = (start: Start, opens: (id: string) => void): void => {
  unions.someCaseOf(start, {opened: ({id}): void => opens(id)});
};

const keepingNote = 'The game is kept in this browser and on Lichess.';

const couldNotStart = 'Lichess could not start the game. Try again in a minute.';

const reasons: Record<StartFailure, Maybe<string>> = {
  busy: some('Lichess is busy. Try again in a minute.'),
  silent: some('Lichess did not answer, so no game opened here. Try again in a minute.'),
  refused: some(couldNotStart),
  signInEnded: some(couldNotStart),
  signedOut: nothing()
};

const askingSaid = 'Asking Lichess for a game.';

const reasonFor = (why: StartFailure): Maybe<string> => reasons[why];

const said = (start: Start): string => unions.someCaseOf(start, {
  asking: (): Maybe<string> => some(askingSaid),
  failed: ({why}): Maybe<string> => reasonFor(why)
}).mBind(heard => heard).orElse(keepingNote);

export const starts = {
  initial, reduce, asked, opened, failed, isAsking, whenOpened, askingSaid, reasonFor, said
};
