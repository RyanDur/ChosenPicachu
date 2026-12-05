import {Path} from 'react-router';
import * as schema from 'schemawax';
import {Maybe, maybe, nothing} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {retiring} from '../retiring';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';

const key = 'demos-pace';

const pace = schema.literalUnion('eager', 'lazy');

type Pace = schema.Output<typeof pace>;

const retiredAsks = schema.object({optional: {[key]: pace}});

const askedNothing: schema.Output<typeof retiredAsks> = {};

const paceAskedIn = (params: URLSearchParams): Maybe<Pace> =>
  maybe(maybe(retiredAsks.decode(Object.fromEntries(params))).orElse(askedNothing)[key]);

const retired = retiring([key]);

const leftBehind = retiring([key, 'demos-origin', 'demos-motion']);

const roomForPace: Record<Pace, MakingRoom> = {eager: 'hover', lazy: 'drop'};

const placeFor = (chosen: Pace, params: URLSearchParams): Path => ({
  pathname: dragSortBook.makingRoom.address,
  search: leftBehind.searchWithout(new URLSearchParams([
    ...addressQuery.without([makingRoomSetting.key], params),
    [makingRoomSetting.key, roomForPace[chosen]]
  ])),
  hash: ''
});

const paceOnTheDragSortTab = (pathname: string, params: URLSearchParams): Maybe<Pace> =>
  pathname === dragSortBook.listItemThatDrags.address ? paceAskedIn(params) : nothing();

export const retiredPace: Mover = {
  movedFrom: (pathname, params) => paceOnTheDragSortTab(pathname, params).map(chosen => placeFor(chosen, params)),
  retired
};
