import {useLocation, useMatch} from 'react-router';
import * as schema from 'schemawax';
import {is, maybe} from '@ryandur/sand';
import {Paths} from '@navigation';
import {useDecodedSearchParams} from '@navigation/searchParams';

const museumParam = {'gallery-tab': schema.string};

const withItsSlash = (pathname: string): string => pathname.endsWith('/') ? pathname : `${pathname}/`;

export const useThreadKey = (): string => {
  const {pathname} = useLocation();
  const {'gallery-tab': museum} = useDecodedSearchParams(museumParam);
  const isOnGallery = is(useMatch({path: Paths.artGallery, end: false}));
  const threadPath = is(useMatch({path: Paths.artGallery, end: true})) ? withItsSlash(pathname) : pathname;
  // the discussions on GitHub are titled with each museum's address from before its name became gallery-tab
  return maybe(isOnGallery ? museum : undefined).map(museumShown => `${threadPath}?tab=${museumShown}`).orElse(pathname);
};
