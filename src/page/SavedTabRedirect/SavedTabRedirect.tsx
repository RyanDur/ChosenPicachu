import {FC} from 'react';
import {Navigate, useHref, useLocation} from 'react-router';
import * as schema from 'schemawax';
import {useHydration} from '@components';
import {maybe} from '@ryandur/sand';
import {useCarriedAddress, useDecodedSearchParams, usePlaceLeftIn} from '@navigation/searchParams';
import {useTabAddresses} from './useTabAddresses';

const savedTabParam = {tab: schema.string};

export const SavedTabRedirect: FC = () => {
  const addresses = useTabAddresses();
  const {tab} = useDecodedSearchParams(savedTabParam);
  const {pathname: root, hash} = useLocation();
  const tabbedPage = root.endsWith('/') ? root : `${root}/`;
  const placeLeft = usePlaceLeftIn(tabbedPage, addresses.ofPlace);
  const first = useHref(addresses.of(''));
  const hydrated = useHydration();
  const pathname = placeLeft.orElse(addresses.of(maybe(tab).orElse('')));
  const savedTab = useCarriedAddress().without(['tab']).toward(`${pathname}${hash}`);
  return <>
    <noscript><meta httpEquiv="refresh" content={`0; url=${first}`}/></noscript>
    {hydrated && <Navigate replace to={savedTab.address}/>}
  </>;
};
