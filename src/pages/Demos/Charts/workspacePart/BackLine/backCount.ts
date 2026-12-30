import {Maybe, maybe} from '@ryandur/sand';
import type {SessionEntries, SessionEntry} from '@page/pageWindow';
import {readerSettings} from '../../../readerSettings';
import {desk} from '../../desk';

const addressOf = ({url}: SessionEntry): Maybe<URL> => maybe(url).map(address => new URL(address));

const pageOf = (entry: SessionEntry): string => addressOf(entry).map(({pathname}) => pathname).orElse('');

const deskOf = (entry: SessionEntry): string => addressOf(entry)
  .mBind(({searchParams}) => maybe(searchParams.get(readerSettings.deskParam))).orElse(desk.unwritten);

const sinceAnotherPage = (entries: readonly SessionEntry[], page: string): readonly SessionEntry[] =>
  entries.slice(Math.max(0, ...entries.flatMap((entry, at) => pageOf(entry) === page ? [] : [at + 1])));

const earlierOnThisDesk = (session: SessionEntries): Maybe<number> =>
  maybe(session.currentEntry).map(current => {
    const onThisDesk = sinceAnotherPage(session.entries().slice(0, current.index + 1), pageOf(current));
    return onThisDesk.slice(0, -1).filter((entry, at) => deskOf(entry) !== deskOf(onThisDesk[at + 1])).length;
  });

const said = (count: number): string => count === 0
  ? 'no earlier desk yet. Change the desk, then press Back.'
  : `${count} earlier ${count === 1 ? 'desk' : 'desks'} to go back to. An add, a removal, a move with the arrow `
    + 'keys and a chosen period each leave one. A drag leaves none.';

const uncounted = 'an add, a removal, a move with the arrow keys and a chosen period each leave an earlier desk '
  + 'to go back to. A drag leaves none.';

const toldFor = (session: SessionEntries): string => earlierOnThisDesk(session).map(said).orElse(uncounted);

export const backCount = {uncounted, toldFor};
