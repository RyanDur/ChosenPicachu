import {FC} from 'react';
import {Header, Listing, mainLook, PageError} from '@page';
import {Concern} from '@pages/Record/concerns';
import {Room as NoSuchRoom} from '@pages/NoRoom';
import {practiceTabListings} from './practice-tab-listings';
import {PracticePage} from './PracticePage';
import {useAddressedConcern} from './useAddressedConcern';

const listings: Record<Concern, Listing> = {
  'Structure': practiceTabListings.structure,
  'Presentation': practiceTabListings.presentation,
  'Behavior': practiceTabListings.behavior
};

const ConcernHeader: FC = () => useAddressedConcern().whenShown(concern =>
  <Header pageName={`Practice ${concern}`} listed={listings[concern]}/>);

export const ErrorBoundary: FC = () => <><ConcernHeader/><main className={mainLook}><PageError/></main></>;

export const Room: FC = () => useAddressedConcern().shownOr(
  () => <><ConcernHeader/><main className={mainLook}><PracticePage/></main></>,
  () => <NoSuchRoom/>);
