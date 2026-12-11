import {Path} from 'react-router';
import * as schema from 'schemawax';
import {matchOn, maybe, Maybe, not, nothing, some} from '@ryandur/sand';
import {addressQuery, DecodedChoices} from '@navigation/search-params';
import {designHeading, stations, storiesHeading} from '@pages/Demos/headings';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';
import {ChangesPlace, changesPlaceSetting} from './parts/sliding-the-neighbors';
import {LeftBehind, leftBehindSetting} from './parts/the-item-left-behind';

const key = 'demos-pace';

const motionKey = 'demos-motion';

const retiredPace = schema.literalUnion('eager', 'lazy');

const lazy: schema.Output<typeof retiredPace> = 'lazy';

const retiredMotion = schema.literalUnion('animated', 'static');

const originKey = 'demos-origin';

const origins = ['keep', 'hide'] as const;

const retiredOrigin = schema.literalUnion(...origins);

const matchOrigin = matchOn([...origins]);

const atTheTop = (pathname: string): Path => ({pathname, search: '', hash: ''});

const partsThatTookThem = new Map<string, string>([
  ['#native-keyboard-story', dragSortBook.theSameMovesFromTheKeyboard.address],
  ['#step-held-in-state', dragSortBook.makingRoom.address]
]);

const placesAtTheTop = [
  ...[1, 2, 3].map(station => `#${stations.idOf(station)}`),
  '#native-sort-story',
  `#${designHeading.id}`,
  `#${storiesHeading.id}`
];

const staticMotion: schema.Output<typeof retiredMotion> = 'static';

const jumps: ChangesPlace = 'jumps';

const jumpingThere: Path = {
  pathname: dragSortBook.slidingTheNeighbors.address,
  search: addressQuery.fromChoices({[changesPlaceSetting.key]: jumps}),
  hash: ''
};

const onTheDrop: MakingRoom = 'drop';

const staticWasChosen = (decoded: DecodedChoices): boolean => decoded[motionKey] === staticMotion;

const makingRoomOnTheDrop = (decoded: DecodedChoices): Path => ({
  pathname: dragSortBook.makingRoom.address,
  search: addressQuery.fromChoices({
    [makingRoomSetting.key]: onTheDrop,
    [changesPlaceSetting.key]: staticWasChosen(decoded) ? jumps : undefined
  }),
  hash: ''
});

const makingRoomIfLazy = (decoded: DecodedChoices): Maybe<Path> =>
  decoded[key] === lazy ? some(makingRoomOnTheDrop(decoded)) : nothing();

const jumpingThereIfStatic = (decoded: DecodedChoices): Maybe<Path> =>
  staticWasChosen(decoded) ? some(jumpingThere) : nothing();

const theItemLeftBehind = (leftBehind: LeftBehind): Path => ({
  pathname: dragSortBook.theItemLeftBehind.address,
  search: addressQuery.fromChoices({[leftBehindSetting.key]: leftBehind}),
  hash: ''
});

const itemLeftBehindAsSaved = (decoded: DecodedChoices): Maybe<Path> =>
  maybe(retiredOrigin.decode(decoded[originKey])).mBind(origin => matchOrigin(origin, {
    keep: (): Path => theItemLeftBehind('stays'),
    hide: (): Path => theItemLeftBehind('fades')
  }));

const partThatTookIt = (hash: string): Maybe<Path> => maybe(partsThatTookThem.get(hash)).map(atTheTop);

const namesAPlaceStillHere = (hash: string): boolean =>
  hash !== '' && not(partsThatTookThem.has(hash)) && not(placesAtTheTop.includes(hash));

const whereTheDialsLead = (decoded: DecodedChoices): Maybe<Path> =>
  makingRoomIfLazy(decoded).or(() => jumpingThereIfStatic(decoded)).or(() => itemLeftBehindAsSaved(decoded));

const keptByTheDialsThere = (part: Path, decoded: DecodedChoices): Path =>
  whereTheDialsLead(decoded).map(byTheDials => byTheDials.pathname === part.pathname ? byTheDials : part).orElse(part);

const topOfTheTabFor = (hash: string): Maybe<Path> =>
  placesAtTheTop.includes(hash) ? some(atTheTop(dragSortBook.listItemThatDrags.address)) : nothing();

export const dragSortOldLinks: Mover = {
  movedFrom: (pathname, decoded, hash) => {
    if (pathname !== dragSortBook.listItemThatDrags.address) return nothing();
    if (namesAPlaceStillHere(hash)) return nothing();
    return partThatTookIt(hash)
      .map(part => keptByTheDialsThere(part, decoded))
      .or(() => whereTheDialsLead(decoded))
      .or(() => topOfTheTabFor(hash));
  },
  retired: retiring({[key]: retiredPace, [motionKey]: retiredMotion, [originKey]: retiredOrigin})
};
