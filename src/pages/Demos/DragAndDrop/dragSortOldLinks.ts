import {Path} from 'react-router';
import * as schema from 'schemawax';
import {Maybe, nothing, some} from '@ryandur/sand';
import {addressQuery, DecodedChoices} from '@navigation/search-params';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';
import {ChangesPlace, changesPlaceSetting} from './parts/sliding-the-neighbors';

const key = 'demos-pace';

const motionKey = 'demos-motion';

const retiredPace = schema.literalUnion('eager', 'lazy');

const lazy: schema.Output<typeof retiredPace> = 'lazy';

const retiredMotion = schema.literalUnion('animated', 'static');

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

export const dragSortOldLinks: Mover = {
  movedFrom: (pathname, decoded) => {
    if (pathname !== dragSortBook.listItemThatDrags.address) return nothing();
    return decoded[key] === lazy ? some(makingRoomOnTheDrop(decoded)) : jumpingThereIfStatic(decoded);
  },
  retired: retiring({[key]: retiredPace, [motionKey]: retiredMotion})
};
