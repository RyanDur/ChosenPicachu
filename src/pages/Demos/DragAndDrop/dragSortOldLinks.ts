import {Path} from 'react-router';
import * as schema from 'schemawax';
import {Maybe, maybe, nothing, some} from '@ryandur/sand';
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

const changesPlaceFor: Record<schema.Output<typeof retiredMotion>, ChangesPlace> = {animated: 'slides', static: 'jumps'};

const slidingTheNeighbors = (motion: schema.Output<typeof retiredMotion>): Path => ({
  pathname: dragSortBook.slidingTheNeighbors.address,
  search: addressQuery.fromChoices({[changesPlaceSetting.key]: changesPlaceFor[motion]}),
  hash: ''
});

const onTheDrop: MakingRoom = 'drop';

const makingRoomOnTheDrop: Path = {
  pathname: dragSortBook.makingRoom.address,
  search: addressQuery.fromChoices({[makingRoomSetting.key]: onTheDrop}),
  hash: ''
};

const motionChosen = (decoded: DecodedChoices): Maybe<Path> =>
  maybe(decoded[motionKey]).mBind(motion => maybe(retiredMotion.decode(motion))).map(slidingTheNeighbors);

export const dragSortOldLinks: Mover = {
  movedFrom: (pathname, decoded) => {
    if (pathname !== dragSortBook.listItemThatDrags.address) return nothing();
    return decoded[key] === lazy ? some(makingRoomOnTheDrop) : motionChosen(decoded);
  },
  retired: retiring({[key]: retiredPace, [motionKey]: retiredMotion})
};
