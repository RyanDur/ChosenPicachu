import {useContext} from 'react';
import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {addressNumbers} from './addressNumbers';
import {museumReply, museumParam} from '@pages/Gallery/museums';
import {opening} from '@pages/Gallery/opening';
import {WallContext} from './wallContext';

const address = {
  'gallery-page': addressNumbers.page,
  'gallery-size': addressNumbers.size,
  'gallery-tab': museumParam,
  'gallery-search': schema.string
};
const firstShown = {'gallery-page': opening.page, 'gallery-size': opening.size};

export const useGallery = () => {
  const {wall, dispatch} = useContext(WallContext);
  return {
    ...useDecodedSearchParams(address, firstShown),
    wall,
    pagination: museumReply.standingOf(wall).map(({pagination}) => pagination),
    dispatch
  };
};
