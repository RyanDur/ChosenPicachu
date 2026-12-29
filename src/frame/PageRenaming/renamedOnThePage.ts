import {matchPath} from 'react-router';
import {is, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {renamedChoices as demosRenamed} from '@pages/Demos/oldLinks';
import {renamedChoices as galleryRenamed} from '@pages/Gallery';
import {renamedChoices as usersRenamed} from '@pages/Users';

const nothingRenamed: ReadonlyMap<string, string> = new Map();

const pages: readonly (readonly [string, ReadonlyMap<string, string>])[] = [
  [Paths.demos, demosRenamed],
  [Paths.artGallery, galleryRenamed],
  [Paths.users, usersRenamed]
];

const pageHolding = (pathname: string) => pages.find(([page]) => is(matchPath({path: page, end: false}, pathname)));

export const renamedOnThePage = {
  under: (pathname: string): ReadonlyMap<string, string> =>
    maybe(pageHolding(pathname)).map(([, renamed]) => renamed).orElse(nothingRenamed)
};
