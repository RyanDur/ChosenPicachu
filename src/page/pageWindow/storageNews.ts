import {attempt, maybe} from '@ryandur/sand';
import {actions, store} from '@components/store';
import type {Page} from './pageContext';

type StorageWrite = Pick<StorageEvent, 'key'>;

type Texts = ReadonlyMap<string, string>;

type PageExited = {readonly type: 'pageExited'; readonly stored: Texts};

const pageExited = actions.creatorsOf<PageExited>()('pageExited');

const nothingStored: Texts = new Map();

const storedOn = (page: Page): Texts => attempt((): Texts => {
  const {localStorage} = page;
  return new Map(Array.from({length: localStorage.length}, (_, at) => maybe(localStorage.key(at)).orElse(''))
    .map(key => [key, maybe(localStorage.getItem(key)).orElse('')]));
}).orElse(nothingStored);

const keysChanged = (before: Texts, after: Texts): readonly string[] =>
  [...new Set([...before.keys(), ...after.keys()])].filter(key => before.get(key) !== after.get(key));

// Safari and Firefox bring a page back as its reader left it, and never tell it what other tabs wrote meanwhile
const heardOn = (page: Page, tell: (write: StorageWrite) => void): () => void => {
  const storedAtLeaving = store<Texts, PageExited>({slice: {initial: nothingStored, reduce: (_, {stored}) => stored}});
  const leaves = (): void => storedAtLeaving.dispatch(pageExited({stored: storedOn(page)}));
  const comesBack = ({persisted}: PageTransitionEvent): void => {
    if (persisted) keysChanged(storedAtLeaving.state, storedOn(page)).forEach(key => tell({key}));
  };
  page.addEventListener('storage', tell);
  page.addEventListener('pagehide', leaves);
  page.addEventListener('pageshow', comesBack);
  return () => {
    page.removeEventListener('storage', tell);
    page.removeEventListener('pagehide', leaves);
    page.removeEventListener('pageshow', comesBack);
  };
};

export const storageNews = {heardOn};
