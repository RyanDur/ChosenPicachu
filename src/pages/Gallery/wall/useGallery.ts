import {maybe} from '@ryandur/sand';
import * as schema from 'schemawax';
import {useDecodedSearchParams} from '@navigation/searchParams';
import {addressNumbers} from './addressNumbers';
import {museumReply, museumDecoder, museums} from '@components/museums';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {pages} from './pages';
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
  const shown = useDecodedSearchParams(address, firstShown);
  return {
    ...shown,
    museumName: maybe(shown['gallery-tab']).map(museums.named).orElse('the gallery'),
    searchBoxText: maybe(shown['gallery-search']).orElse(''),
    wall,
    pages: pages.of(museumReply.standingOf(wall).map(({pagination}) => pagination)),
    dispatch
  };
};
