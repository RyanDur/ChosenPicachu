import {Maybe} from '@ryandur/sand';
import {actions, reducers} from '@components/store';
import {unions} from '@components/unions';

type Asking = {readonly type: 'asking'; readonly id: string; readonly refusals: number};

export type Removal =
  | {readonly type: 'notAsked'}
  | Asking
  | {readonly type: 'kept'; readonly id: string}
  | {readonly type: 'removed'};

export type RemovalChange =
  | {readonly type: 'asked'; readonly id: string}
  | {readonly type: 'kept'}
  | {readonly type: 'refused'}
  | {readonly type: 'removed'}
  | {readonly type: 'boardLeftThePage'}
  | {readonly type: 'storageBlocked'};

const initial: Removal = {type: 'notAsked'};

const whileAsking = (removal: Removal, next: (asking: Asking) => Removal): Removal =>
  unions.someCaseOf(removal, {asking: (asking): Removal => next(asking)}).orElse(removal);

const reduce = reducers.from<Removal, RemovalChange>({
  asked: (_, {id}): Removal => ({type: 'asking', id, refusals: 0}),
  kept: (removal): Removal => whileAsking(removal, ({id}): Removal => ({type: 'kept', id})),
  refused: (removal): Removal =>
    whileAsking(removal, (asking): Removal => ({...asking, refusals: asking.refusals + 1})),
  removed: (): Removal => ({type: 'removed'}),
  boardLeftThePage: (): Removal => initial,
  storageBlocked: (): Removal => initial
});

const change = actions.creatorsOf<RemovalChange>();

const asked = change('asked');
const kept = change('kept');
const refused = change('refused');
const removed = change('removed');
const boardLeftThePage = change('boardLeftThePage');
const storageBlocked = change('storageBlocked');

const boardOf = (removal: Removal): Maybe<string> => unions.someCaseOf(removal, {
  asking: ({id}): string => id,
  kept: ({id}): string => id
});

const asksAbout = (removal: Removal, id: string): boolean =>
  unions.someCaseOf(removal, {asking: (asking): boolean => asking.id === id}).orElse(false);

const wasKept = (removal: Removal, id: string): boolean =>
  unions.someCaseOf(removal, {kept: (keeping): boolean => keeping.id === id}).orElse(false);

const refusals = (removal: Removal): number =>
  unions.someCaseOf(removal, {asking: (asking): number => asking.refusals}).orElse(0);

const said = (removal: Removal): string =>
  unions.someCaseOf(removal, {removed: (): string => 'Game removed.'}).orElse('');

export const removals = {
  initial, reduce, asked, kept, refused, removed, boardLeftThePage, storageBlocked,
  boardOf, asksAbout, wasKept, refusals, said
};
