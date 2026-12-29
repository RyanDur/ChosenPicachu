import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {addressNumbers} from './addressNumbers';
import {museumReply, museumDecoder} from '@pages/Gallery/museums';
import {opening} from '@pages/Gallery/opening';
import {useWall} from './useWall';

const address = {
  'gallery-page': addressNumbers.page,
  'gallery-size': addressNumbers.size,
  'gallery-tab': museumDecoder,
  'gallery-search': schema.string
};
const firstShown = {'gallery-page': opening.page, 'gallery-size': opening.size};

export const useGallery = () => {
  const {wall, dispatch} = useWall();
  return {
    ...useDecodedSearchParams(address, firstShown),
    wall,
    pagination: museumReply.standingOf(wall).map(({pagination}) => pagination),
    dispatch
  };
};
