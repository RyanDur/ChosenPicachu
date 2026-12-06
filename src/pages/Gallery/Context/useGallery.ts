import {useContext} from 'react';
import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/search-params';
import {addressNumbers} from '@pages/Gallery/addressNumbers';
import {museumReply, sourceParam} from '@pages/Gallery/museums';
import {opening} from '@pages/Gallery/opening';
import {Wall} from './wall';

const address = {
  'gallery-page': addressNumbers.page,
  'gallery-size': addressNumbers.size,
  'gallery-tab': sourceParam,
  'gallery-search': schema.string
};
const firstShown = {'gallery-page': opening.page, 'gallery-size': opening.size};

export const useGallery = () => {
  const {wall, dispatch} = useContext(Wall);
  return {
    ...useDecodedSearchParams(address, firstShown),
    wall,
    pagination: museumReply.standingOf(wall).map(({pagination}) => pagination),
    dispatch
  };
};
