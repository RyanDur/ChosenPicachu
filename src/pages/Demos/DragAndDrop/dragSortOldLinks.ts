import {Path} from 'react-router';
import * as schema from 'schemawax';
import {maybe, Maybe, nothing, some} from '@ryandur/sand';
import {addressQuery, DecodedChoices} from '@navigation/search-params';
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

const retiredOrigin = schema.literalUnion('keep', 'hide');

const leftBehindFor: Record<schema.Output<typeof retiredOrigin>, LeftBehind> = {keep: 'stays', hide: 'fades'};

const atTheTop = (pathname: string): Path => ({pathname, search: '', hash: ''});

const placesThatMoved = new Map<string, string>([
  ['#station-1', dragSortBook.listItemThatDrags.address],
  ['#station-2', dragSortBook.listItemThatDrags.address],
  ['#station-3', dragSortBook.listItemThatDrags.address],
  ['#native-sort-story', dragSortBook.listItemThatDrags.address],
  ['#phase-design', dragSortBook.listItemThatDrags.address],
  ['#phase-stories', dragSortBook.listItemThatDrags.address],
  ['#native-keyboard-story', dragSortBook.theSameMovesFromTheKeyboard.address],
  ['#step-held-in-state', dragSortBook.makingRoom.address]
]);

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

const jumpingThereIfStatic = (decoded: DecodedChoices): Maybe<Path> =>
  staticWasChosen(decoded) ? some(jumpingThere) : nothing();

const itemLeftBehindAsSaved = (decoded: DecodedChoices): Maybe<Path> =>
  maybe(Object.entries(leftBehindFor).find(([origin]) => origin === decoded[originKey]))
    .map(([, leftBehind]): Path => ({
      pathname: dragSortBook.theItemLeftBehind.address,
      search: addressQuery.fromChoices({[leftBehindSetting.key]: leftBehind}),
      hash: ''
    }));

const placeThatTookIt = (hash: string): Maybe<Path> => maybe(placesThatMoved.get(hash)).map(atTheTop);

export const dragSortOldLinks: Mover = {
  movedFrom: (pathname, decoded, hash) => {
    if (pathname !== dragSortBook.listItemThatDrags.address) return nothing();
    if (decoded[key] === lazy) return some(makingRoomOnTheDrop(decoded));
    return jumpingThereIfStatic(decoded).or(() => itemLeftBehindAsSaved(decoded)).or(() => placeThatTookIt(hash));
  },
  retired: retiring({[key]: retiredPace, [motionKey]: retiredMotion, [originKey]: retiredOrigin})
};
