import {Path} from 'react-router';
import * as schema from 'schemawax';
import {nothing, some} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {retiring} from '../retiring';
import {firstAsked} from '../firstAsked';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';

const key = 'demos-pace';

const retiredAsks = schema.object({optional: {[key]: schema.literalUnion('eager', 'lazy')}});

const askedNothing: schema.Output<typeof retiredAsks> = {};

const leftBehind = retiring([key, 'demos-origin', 'demos-motion']);

const onTheDrop: MakingRoom = 'drop';

const makingRoomOnTheDrop = (params: URLSearchParams): Path => ({
  pathname: dragSortBook.makingRoom.address,
  search: leftBehind.searchWithout(new URLSearchParams([
    ...addressQuery.without([makingRoomSetting.key], params),
    [makingRoomSetting.key, onTheDrop]
  ])),
  hash: ''
});

const lazyOnTheDragSortTab = (pathname: string, params: URLSearchParams): boolean =>
  pathname === dragSortBook.listItemThatDrags.address && firstAsked.decodedBy(retiredAsks, params, askedNothing)[key] === 'lazy';

export const retiredPace: Mover = {
  movedFrom: (pathname, params) =>
    lazyOnTheDragSortTab(pathname, params) ? some(makingRoomOnTheDrop(params)) : nothing(),
  retired: retiring([key])
};
