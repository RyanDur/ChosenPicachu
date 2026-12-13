import {Maybe, maybe} from '@ryandur/sand';
import type {SessionEntries, SessionEntry} from '@transport';

const pageOf = ({url}: SessionEntry): string => maybe(url).map(address => new URL(address).pathname).orElse('');

const earlierOnThisDesk = (entries: SessionEntries): Maybe<number> =>
  maybe(entries.currentEntry).map(current => entries.entries().slice(0, current.index)
    .filter(entry => pageOf(entry) === pageOf(current)).length);

const said = (count: number): string => count === 0
  ? 'no earlier address yet. Change the desk, then press Back.'
  : `${count} earlier ${count === 1 ? 'address' : 'addresses'} to go back to. An add, a removal, a move with the arrow `
    + 'keys and a chosen period each leave one. A drag leaves none.';

export const backCount = {earlierOnThisDesk, said};
