import {Path} from 'react-router';
import * as schema from 'schemawax';
import {nothing, some} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';

const key = 'demos-pace';

const retiredPace = schema.literalUnion('eager', 'lazy');

const lazy: schema.Output<typeof retiredPace> = 'lazy';

const onTheDrop: MakingRoom = 'drop';

const makingRoomOnTheDrop: Path = {
  pathname: dragSortBook.makingRoom.address,
  search: addressQuery.fromChoices({[makingRoomSetting.key]: onTheDrop}),
  hash: ''
};

export const dragSortOldLinks: Mover = {
  movedFrom: (pathname, decoded) => pathname === dragSortBook.listItemThatDrags.address && decoded[key] === lazy
    ? some(makingRoomOnTheDrop)
    : nothing(),
  retired: retiring({[key]: retiredPace})
};
