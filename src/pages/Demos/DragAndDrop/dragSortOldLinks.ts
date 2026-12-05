import {Path} from 'react-router';
import * as schema from 'schemawax';
import {maybe, nothing, some} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {RetiredAsked, retiring} from '../retiring';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';

const key = 'demos-pace';

const retiredPace = schema.literalUnion('eager', 'lazy');

const lazy: schema.Output<typeof retiredPace> = 'lazy';

const askedForLazy = (asked: RetiredAsked): boolean =>
  maybe(retiredPace.decode(asked[key])).map(pace => pace === lazy).orElse(false);

const onTheDrop: MakingRoom = 'drop';

const makingRoomOnTheDrop: Path = {
  pathname: dragSortBook.makingRoom.address,
  search: addressQuery.fromChoices({[makingRoomSetting.key]: onTheDrop}),
  hash: ''
};

export const dragSortOldLinks: Mover = {
  movedFrom: (pathname, asked) =>
    pathname === dragSortBook.listItemThatDrags.address && askedForLazy(asked) ? some(makingRoomOnTheDrop) : nothing(),
  retired: retiring([key])
};
