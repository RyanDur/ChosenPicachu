import {reducers} from '@components/store';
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
  | {readonly type: 'removed'};

const initial: Removal = {type: 'notAsked'};

const whileAsking = (removal: Removal, next: (asking: Asking) => Removal): Removal =>
  unions.someCaseOf(removal, 'type', {asking: (asking): Removal => next(asking)}).orElse(removal);

const reduce = reducers.from<Removal, RemovalChange>({
  asked: (_, {id}): Removal => ({type: 'asking', id, refusals: 0}),
  kept: (removal): Removal => whileAsking(removal, ({id}): Removal => ({type: 'kept', id})),
  refused: (removal): Removal =>
    whileAsking(removal, (asking): Removal => ({...asking, refusals: asking.refusals + 1})),
  removed: (): Removal => ({type: 'removed'})
});

const asked = (id: string): RemovalChange => ({type: 'asked', id});
const kept = (): RemovalChange => ({type: 'kept'});
const refused = (): RemovalChange => ({type: 'refused'});
const removed = (): RemovalChange => ({type: 'removed'});

const asksAbout = (removal: Removal, id: string): boolean =>
  unions.someCaseOf(removal, 'type', {asking: (asking): boolean => asking.id === id}).orElse(false);

const wasKept = (removal: Removal, id: string): boolean =>
  unions.someCaseOf(removal, 'type', {kept: (keeping): boolean => keeping.id === id}).orElse(false);

const refusals = (removal: Removal): number =>
  unions.someCaseOf(removal, 'type', {asking: (asking): number => asking.refusals}).orElse(0);

const said = (removal: Removal): string =>
  unions.someCaseOf(removal, 'type', {removed: (): string => 'Game removed.'}).orElse('');

export const removals = {initial, reduce, asked, kept, refused, removed, asksAbout, wasKept, refusals, said};
