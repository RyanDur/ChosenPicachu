import {FC} from 'react';
import {Path} from 'react-router';
import {Maybe, maybe} from '@ryandur/sand';
import {useSearchParamsOnceHydrated} from '@navigation/search-params';
import {MovesOn} from '../MovesOn';
import {movedAddress} from '../moved-address';
import {retiring} from '../retiring';
import {dragSortBook} from './drag-sort-book';

const pace = 'demos-pace';

const roomForPace = new Map([['eager', 'hover'], ['lazy', 'drop']]);

const leftBehind = retiring([pace, 'demos-origin', 'demos-motion']);

const makingRoomFor = (params: URLSearchParams): Maybe<Path> =>
  maybe(params.get(pace)).mBind(chosen => maybe(roomForPace.get(chosen))).map(room => ({
    pathname: dragSortBook.makingRoom.address,
    search: leftBehind.searchWithout(new URLSearchParams([...params, ['demos-makes-room', room]])),
    hash: ''
  }));

export const ToMovedAddress: FC = () => <MovesOn to={movedAddress(makingRoomFor(useSearchParamsOnceHydrated()))}/>;
