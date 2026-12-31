import {Path} from 'react-router';
import * as schema from 'schemawax';
import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {addressQuery, DecodedChoices} from '@navigation/searchParams';
import {designHeading, stations, storiesHeading} from '@pages/Demos/headings';
import {retiredChoices, type OldLinks} from '../oldLinks';
import {dragSortBook} from './partPages';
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

const successorParts = new Map<string, string>([
  ['#native-keyboard-story', dragSortBook.addressOf('the-same-moves-from-the-keyboard')],
  ['#step-held-in-state', dragSortBook.addressOf('making-room')]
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
  pathname: dragSortBook.addressOf('sliding-the-neighbors'),
  search: addressQuery.fromChoices({[reorderAnimationSetting.key]: jumps}),
  hash: ''
};

const dropTiming: ReorderTiming = 'drop';

const staticWasChosen = (decoded: DecodedChoices): boolean => decoded[motionKey] === staticMotion;

const dropReorderPath = (decoded: DecodedChoices): Path => ({
  pathname: dragSortBook.addressOf('making-room'),
  search: addressQuery.fromChoices({
    [reorderTimingSetting.key]: dropTiming,
    [reorderAnimationSetting.key]: staticWasChosen(decoded) ? jumps : undefined
  }),
  hash: ''
});

const lazyDropReorderPath = (decoded: DecodedChoices): Maybe<Path> =>
  decoded[key] === lazy ? some(dropReorderPath(decoded)) : nothing();

const staticMotionPath = (decoded: DecodedChoices): Maybe<Path> =>
  staticWasChosen(decoded) ? some(jumpingThere) : nothing();

const dragSourceWith = (fading: DragSourceFading): Path => ({
  pathname: dragSortBook.addressOf('the-item-left-behind'),
  search: addressQuery.fromChoices({[dragSourceSetting.key]: fading}),
  hash: ''
});

const dragSourceAsSaved = (decoded: DecodedChoices): Maybe<Path> =>
  maybe(retiredOrigin.decode(decoded[originKey])).map(origin => dragSourceWith(dragSourceFadingFor[origin]));

const successorPath = (hash: string): Maybe<Path> => maybe(successorParts.get(hash)).map(pageTop);

const {headingId} = dragSortBook.currentPart('a-list-item-that-drags');

const namesPlaceStillHere = (hash: string): boolean => hash === `#${headingId}`;

const dialDestination = (decoded: DecodedChoices): Maybe<Path> =>
  lazyDropReorderPath(decoded).or(() => staticMotionPath(decoded)).or(() => dragSourceAsSaved(decoded));

const partPathWithDials = (part: Path, decoded: DecodedChoices): Path =>
  dialDestination(decoded).map(dialPath => dialPath.pathname === part.pathname ? dialPath : part).orElse(part);

const tabTopFor = (hash: string): Maybe<Path> =>
  topHashes.includes(hash) ? some(pageTop(dragSortBook.addressOf('a-list-item-that-drags'))) : nothing();

export const dragSortOldLinks: OldLinks = {
  movedFrom: (pathname, decoded, hash) => {
    if (pathname !== dragSortBook.addressOf('a-list-item-that-drags')) return nothing();
    if (namesPlaceStillHere(hash)) return nothing();
    return successorPath(hash)
      .map(part => partPathWithDials(part, decoded))
      .or(() => dialDestination(decoded))
      .or(() => tabTopFor(hash));
  },
  retired: retiredChoices.from({[key]: retiredPace, [motionKey]: retiredMotion, [originKey]: retiredOrigin})
};
