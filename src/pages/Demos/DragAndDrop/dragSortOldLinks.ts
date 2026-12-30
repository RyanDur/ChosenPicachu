import {Path} from 'react-router';
import * as schema from 'schemawax';
import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {addressQuery, DecodedChoices} from '@navigation/searchParams';
import {designHeading, stations, storiesHeading} from '@pages/Demos/headings';
import {retiredChoices, type OldLinks} from '../oldLinks';
import {dragSortBook, draggableItemHeadingId} from './partPages';
import {ReorderTiming, reorderTimingSetting} from './reorderTimingPart';
import {ReorderAnimation, reorderAnimationSetting} from './reorderAnimationPart';
import {DragSourceFading, dragSourceSetting} from './dragSourcePart';

const key = 'demos-pace';

const motionKey = 'demos-motion';

const retiredPace = schema.literalUnion('eager', 'lazy');

const lazy: schema.Output<typeof retiredPace> = 'lazy';

const retiredMotion = schema.literalUnion('animated', 'static');

const originKey = 'demos-origin';

const retiredOrigin = schema.literalUnion('keep', 'hide');

const dragSourceFadingFor: Record<schema.Output<typeof retiredOrigin>, DragSourceFading> = {keep: 'stays', hide: 'fades'};

const pageTop = (pathname: string): Path => ({pathname, search: '', hash: ''});

const partsThatTookThem = new Map<string, string>([
  ['#native-keyboard-story', dragSortBook.keyboardReorderPart.address],
  ['#step-held-in-state', dragSortBook.reorderTimingPart.address]
]);

const topHashes = [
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

const dropTiming: ReorderTiming = 'drop';

const staticWasChosen = (decoded: DecodedChoices): boolean => decoded[motionKey] === staticMotion;

const dropReorderPath = (decoded: DecodedChoices): Path => ({
  pathname: dragSortBook.reorderTimingPart.address,
  search: addressQuery.fromChoices({
    [reorderTimingSetting.key]: dropTiming,
    [reorderAnimationSetting.key]: staticWasChosen(decoded) ? jumps : undefined
  }),
  hash: ''
});

const lazyDropReorderPath = (decoded: DecodedChoices): Maybe<Path> =>
  decoded[key] === lazy ? some(dropReorderPath(decoded)) : nothing();

const jumpingThereIfStatic = (decoded: DecodedChoices): Maybe<Path> =>
  staticWasChosen(decoded) ? some(jumpingThere) : nothing();

const dragSourceWith = (fading: DragSourceFading): Path => ({
  pathname: dragSortBook.dragSourcePart.address,
  search: addressQuery.fromChoices({[dragSourceSetting.key]: fading}),
  hash: ''
});

const dragSourceAsSaved = (decoded: DecodedChoices): Maybe<Path> =>
  maybe(retiredOrigin.decode(decoded[originKey])).map(origin => dragSourceWith(dragSourceFadingFor[origin]));

const partThatTookIt = (hash: string): Maybe<Path> => maybe(partsThatTookThem.get(hash)).map(pageTop);

const namesAPlaceStillHere = (hash: string): boolean => hash === `#${draggableItemHeadingId}`;

const dialDestination = (decoded: DecodedChoices): Maybe<Path> =>
  lazyDropReorderPath(decoded).or(() => jumpingThereIfStatic(decoded)).or(() => dragSourceAsSaved(decoded));

const partPathWithDials = (part: Path, decoded: DecodedChoices): Path =>
  dialDestination(decoded).map(dialPath => dialPath.pathname === part.pathname ? dialPath : part).orElse(part);

const tabTopFor = (hash: string): Maybe<Path> =>
  topHashes.includes(hash) ? some(pageTop(dragSortBook.draggableItemPart.address)) : nothing();

export const dragSortOldLinks: OldLinks = {
  movedFrom: (pathname, decoded, hash) => {
    if (pathname !== dragSortBook.draggableItemPart.address) return nothing();
    if (namesAPlaceStillHere(hash)) return nothing();
    return partThatTookIt(hash)
      .map(part => partPathWithDials(part, decoded))
      .or(() => dialDestination(decoded))
      .or(() => tabTopFor(hash));
  },
  retired: retiredChoices.from({[key]: retiredPace, [motionKey]: retiredMotion, [originKey]: retiredOrigin})
};
