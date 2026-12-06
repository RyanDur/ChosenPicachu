import {FC, useContext} from 'react';
import {Navigate, useHref, useLocation} from 'react-router';
import * as schema from 'schemawax';
import {useHydrated} from '@components';
import {maybe} from '@ryandur/sand';
import {useCarriedAddress, useDecodedSearchParams} from '@navigation/search-params';
import {usePlaceLeftIn} from './usePlaceLeftIn';
import {SavedTabAddress} from './SavedTabAddress';

const savedTabParam = {tab: schema.string};

export const ToSavedTab: FC = () => {
  const addressOf = useContext(SavedTabAddress);
  const {tab} = useDecodedSearchParams(savedTabParam);
  const {pathname: root, hash} = useLocation();
  const tabbedPage = root.endsWith('/') ? root : `${root}/`;
  const placeLeft = usePlaceLeftIn(tabbedPage);
  const first = useHref(addressOf(''));
  const hydrated = useHydrated();
  const pathname = placeLeft.orElse(addressOf(maybe(tab).orElse('')));
  const savedTab = useCarriedAddress().without(['tab']).toward(`${pathname}${hash}`);
  return <>
    <noscript><meta httpEquiv="refresh" content={`0; url=${first}`}/></noscript>
    {hydrated && <Navigate replace to={savedTab.address}/>}
  </>;
};
