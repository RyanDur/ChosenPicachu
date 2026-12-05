import {Path} from 'react-router';
import * as schema from 'schemawax';
import {Maybe, maybe, nothing} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {retiring} from '../retiring';
import {retiredAsked} from '../retiredAsked';
import type {Mover} from '../movers';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';

const key = 'demos-pace';

const pace = schema.literalUnion('eager', 'lazy');

type Pace = schema.Output<typeof pace>;

const retiredAsks = schema.object({optional: {[key]: pace}});

const askedNothing: schema.Output<typeof retiredAsks> = {};

const paceAskedIn = (params: URLSearchParams): Maybe<Pace> =>
  maybe(retiredAsked(retiredAsks, params, askedNothing)[key]);

const retired = retiring([key]);

const leftBehind = retiring([key, 'demos-origin', 'demos-motion']);

const onTheDrop: MakingRoom = 'drop';

const placeFor: Record<Pace, (params: URLSearchParams, hash: string) => Path> = {
  eager: (params, hash) =>
    ({pathname: dragSortBook.listItemThatDrags.address, search: retired.searchWithout(params), hash}),
  lazy: params => ({
    pathname: dragSortBook.makingRoom.address,
    search: leftBehind.searchWithout(new URLSearchParams([
      ...addressQuery.without([makingRoomSetting.key], params),
      [makingRoomSetting.key, onTheDrop]
    ])),
    hash: ''
  })
};

const paceOnTheDragSortTab = (pathname: string, params: URLSearchParams): Maybe<Pace> =>
  pathname === dragSortBook.listItemThatDrags.address ? paceAskedIn(params) : nothing();

export const retiredPace: Mover = {
  movedFrom: (pathname, params, hash) =>
    paceOnTheDragSortTab(pathname, params).map(chosen => placeFor[chosen](params, hash)),
  retired
};
