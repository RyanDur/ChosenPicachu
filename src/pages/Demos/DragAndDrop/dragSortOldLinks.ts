import {Path} from 'react-router';
import * as schema from 'schemawax';
import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {addressQuery, DecodedChoices} from '@navigation/searchParams';
import {designHeading, stations, storiesHeading} from '@pages/Demos/headings';
import {retiredChoices} from '../retiredChoices';
import type {OldLinks} from '../oldLinks';
import {dragSortBook} from './dragSortBook';
import {draggableItemHeadingId} from './draggableItemHeadingId';
import {ReorderTiming, reorderTimingSetting} from './parts/reorderTiming';
import {ReorderAnimation, reorderAnimationSetting} from './parts/reorderAnimation';
import {DragSourceFading, dragSourceSetting} from './parts/dragSource';

const key = 'demos-pace';

const motionKey = 'demos-motion';

const retiredPace = schema.literalUnion('eager', 'lazy');

const lazy: schema.Output<typeof retiredPace> = 'lazy';

const retiredMotion = schema.literalUnion('animated', 'static');

const originKey = 'demos-origin';

const retiredOrigin = schema.literalUnion('keep', 'hide');

const dragSourceFadingFor: Record<schema.Output<typeof retiredOrigin>, DragSourceFading> = {keep: 'stays', hide: 'fades'};

const atTheTop = (pathname: string): Path => ({pathname, search: '', hash: ''});

const partsThatTookThem = new Map<string, string>([
  ['#native-keyboard-story', dragSortBook.keyboardReorderPart.address],
  ['#step-held-in-state', dragSortBook.reorderTimingPart.address]
]);

const placesAtTheTop = [
  ...[1, 2, 3].map(station => `#${stations.idOf(station)}`),
  '#native-sort-story',
  `#${designHeading.id}`,
  `#${storiesHeading.id}`
];

const staticMotion: schema.Output<typeof retiredMotion> = 'static';

const jumps: ReorderAnimation = 'jumps';

const jumpingThere: Path = {
  pathname: dragSortBook.reorderAnimationPart.address,
  search: addressQuery.fromChoices({[reorderAnimationSetting.key]: jumps}),
  hash: ''
};

const onTheDrop: ReorderTiming = 'drop';

const staticWasChosen = (decoded: DecodedChoices): boolean => decoded[motionKey] === staticMotion;

const reorderingOnTheDrop = (decoded: DecodedChoices): Path => ({
  pathname: dragSortBook.reorderTimingPart.address,
  search: addressQuery.fromChoices({
    [reorderTimingSetting.key]: onTheDrop,
    [reorderAnimationSetting.key]: staticWasChosen(decoded) ? jumps : undefined
  }),
  hash: ''
});

const reorderingOnTheDropIfLazy = (decoded: DecodedChoices): Maybe<Path> =>
  decoded[key] === lazy ? some(reorderingOnTheDrop(decoded)) : nothing();

const jumpingThereIfStatic = (decoded: DecodedChoices): Maybe<Path> =>
  staticWasChosen(decoded) ? some(jumpingThere) : nothing();

const dragSourceWith = (fading: DragSourceFading): Path => ({
  pathname: dragSortBook.dragSourcePart.address,
  search: addressQuery.fromChoices({[dragSourceSetting.key]: fading}),
  hash: ''
});

const dragSourceAsSaved = (decoded: DecodedChoices): Maybe<Path> =>
  maybe(retiredOrigin.decode(decoded[originKey])).map(origin => dragSourceWith(dragSourceFadingFor[origin]));

const partThatTookIt = (hash: string): Maybe<Path> => maybe(partsThatTookThem.get(hash)).map(atTheTop);

const namesAPlaceStillHere = (hash: string): boolean => hash === `#${draggableItemHeadingId}`;

const whereTheDialsLead = (decoded: DecodedChoices): Maybe<Path> =>
  reorderingOnTheDropIfLazy(decoded).or(() => jumpingThereIfStatic(decoded)).or(() => dragSourceAsSaved(decoded));

const keptByTheDialsThere = (part: Path, decoded: DecodedChoices): Path =>
  whereTheDialsLead(decoded).map(byTheDials => byTheDials.pathname === part.pathname ? byTheDials : part).orElse(part);

const topOfTheTabFor = (hash: string): Maybe<Path> =>
  placesAtTheTop.includes(hash) ? some(atTheTop(dragSortBook.draggableItemPart.address)) : nothing();

export const dragSortOldLinks: OldLinks = {
  movedFrom: (pathname, decoded, hash) => {
    if (pathname !== dragSortBook.draggableItemPart.address) return nothing();
    if (namesAPlaceStillHere(hash)) return nothing();
    return partThatTookIt(hash)
      .map(part => keptByTheDialsThere(part, decoded))
      .or(() => whereTheDialsLead(decoded))
      .or(() => topOfTheTabFor(hash));
  },
  choicesImpliedAt: () => ({}),
  retired: retiredChoices.from({[key]: retiredPace, [motionKey]: retiredMotion, [originKey]: retiredOrigin})
};
