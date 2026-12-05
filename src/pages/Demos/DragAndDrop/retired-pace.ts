import {Path} from 'react-router';
import * as schema from 'schemawax';
import {Maybe, maybe, nothing} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {retiring} from '../retiring';
import {dragSortBook} from './drag-sort-book';
import {MakingRoom, makingRoomSetting} from './parts/making-room';

const key = 'demos-pace';

const pace = schema.literalUnion('eager', 'lazy');

type Pace = schema.Output<typeof pace>;

const roomForPace: Record<Pace, MakingRoom> = {eager: 'hover', lazy: 'drop'};

const leftBehind = retiring([key, 'demos-origin', 'demos-motion']);

const paceOnTheDragSortTab = (pathname: string, params: URLSearchParams): Maybe<Pace> =>
  pathname === dragSortBook.listItemThatDrags.address ? maybe(pace.decode(params.get(key))) : nothing();

const movedFrom = (pathname: string, params: URLSearchParams): Maybe<Path> =>
  paceOnTheDragSortTab(pathname, params).map(chosen => ({
    pathname: dragSortBook.makingRoom.address,
    search: leftBehind.searchWithout(
      new URLSearchParams([
        ...addressQuery.without([makingRoomSetting.key], params),
        [makingRoomSetting.key, roomForPace[chosen]]
      ])),
    hash: ''
  }));

export const retiredPace = {key, movedFrom};
