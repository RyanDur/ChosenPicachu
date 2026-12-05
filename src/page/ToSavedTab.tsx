import {FC} from 'react';
import {Navigate, useHref, useLocation} from 'react-router';
import {useHydrated} from '@components';
import {maybe} from '@ryandur/sand';
import {addressQuery, placesKept, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {usePlaceLeftIn} from './usePlaceLeftIn';

export const ToSavedTab: FC<{addressOf: (tab?: string) => string}> = ({addressOf}) => {
  const params = useSearchParamsOnceHydrated();
  const {pathname: root, hash} = useLocation();
  const tabbedPage = root.endsWith('/') ? root : `${root}/`;
  const placeLeft = usePlaceLeftIn(tabbedPage);
  const first = useHref(addressOf());
  const hydrated = useHydrated();
  const dials = addressQuery.without(['tab'], placesKept.arrivedIn(tabbedPage, params));
  const pathname = placeLeft.orElse(addressOf(maybe(params.get('tab')).orElse('')));
  const savedTab = {pathname, search: addressQuery.fromParams(dials), hash};
  return <>
    <noscript><meta httpEquiv="refresh" content={`0; url=${first}`}/></noscript>
    {hydrated && <Navigate replace to={savedTab}/>}
  </>;
};
