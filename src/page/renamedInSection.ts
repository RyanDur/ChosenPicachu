import {maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {renamedChoices as demosRenamed} from '@pages/Demos';
import {renamedChoices as galleryRenamed} from '@pages/Gallery';

const nothingRenamed: ReadonlyMap<string, string> = new Map();

const sections: readonly (readonly [string, ReadonlyMap<string, string>])[] = [
  [Paths.demos, demosRenamed],
  [Paths.artGallery, galleryRenamed]
];

const sectionHolding = (pathname: string) => sections.find(([section]) => pathname.startsWith(section));

export const renamedInSection = {
  at: (pathname: string): ReadonlyMap<string, string> =>
    maybe(sectionHolding(pathname)).map(([, renamed]) => renamed).orElse(nothingRenamed)
};
