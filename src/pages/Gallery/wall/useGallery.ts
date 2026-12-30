import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {addressNumbers} from './addressNumbers';
import {museumReply, museumDecoder} from '@components/museums';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {useWall} from './useWall';

const address = {
  'gallery-page': addressNumbers.page,
  'gallery-size': addressNumbers.size,
  'gallery-tab': museumDecoder,
  'gallery-search': schema.string
};
const firstShown = {'gallery-page': openingChoices.page, 'gallery-size': openingChoices.size};

export const useGallery = () => {
  const {wall, dispatch} = useWall();
  return {
    ...useDecodedSearchParams(address, firstShown),
    wall,
    pagination: museumReply.standingOf(wall).map(({pagination}) => pagination),
    dispatch
  };
};
