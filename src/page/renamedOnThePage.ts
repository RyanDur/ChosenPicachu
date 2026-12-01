import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {renamedChoices as demosRenamed} from '@pages/Demos';
import {renamedChoices as galleryRenamed} from '@pages/Gallery';

const nothingRenamed: ReadonlyMap<string, string> = new Map();

const pages: readonly (readonly [string, ReadonlyMap<string, string>])[] = [
  [Paths.demos, demosRenamed],
  [Paths.artGallery, galleryRenamed]
];

const pageHolding = (pathname: string) => pages.find(([page]) => pathname.startsWith(page));

export const renamedOnThePage = {
  under: (pathname: string): ReadonlyMap<string, string> =>
    maybe(pageHolding(pathname)).map(([, renamed]) => renamed).orElse(nothingRenamed)
};
