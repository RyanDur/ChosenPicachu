import {Path} from 'react-router';
import {Maybe, maybe, nothing} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import {dragSortBook} from './DragAndDrop';
import {retiring} from './retiring';

const key = 'demos-pace';

const makesRoomKey = 'demos-makes-room';

const roomForPace = new Map([['eager', 'hover'], ['lazy', 'drop']]);

const leftBehind = retiring([key, 'demos-origin', 'demos-motion']);

const paceOnTheDragSortTab = (pathname: string, params: URLSearchParams): Maybe<string> =>
  pathname === dragSortBook.listItemThatDrags.address ? maybe(params.get(key)) : nothing();

const movedFrom = (pathname: string, params: URLSearchParams): Maybe<Path> =>
  paceOnTheDragSortTab(pathname, params).mBind(chosen => maybe(roomForPace.get(chosen))).map(room => ({
    pathname: dragSortBook.makingRoom.address,
    search: leftBehind.searchWithout(
      new URLSearchParams([...addressQuery.without([makesRoomKey], params), [makesRoomKey, room]])),
    hash: ''
  }));

export const retiredPace = {key, movedFrom};
