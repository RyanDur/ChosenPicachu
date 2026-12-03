import {FC} from 'react';
import {Navigate, useHref, useLocation} from 'react-router';
import {useHydrated} from '@components';
import {maybe, Maybe} from '@ryandur/sand';
import {addressQuery, placesKept, useSearchParamsOnceHydrated} from '@navigation/search-params';

type SavedTab = {addressOf: (tab?: string) => string; placeLeft: Maybe<string>};

export const ToSavedTab: FC<SavedTab> = ({addressOf, placeLeft}) => {
  const params = useSearchParamsOnceHydrated();
  const {hash} = useLocation();
  const first = useHref(addressOf());
  const hydrated = useHydrated();
  const dials = new URLSearchParams(params);
  [...placesKept.names, 'tab'].forEach(name => dials.delete(name));
  const pathname = placeLeft.orElse(addressOf(maybe(params.get('tab')).orElse('')));
  const savedTab = {pathname, search: addressQuery.from(dials), hash};
  return <>
    <noscript><meta httpEquiv="refresh" content={`0; url=${first}`}/></noscript>
    {hydrated && <Navigate replace to={savedTab}/>}
  </>;
};
