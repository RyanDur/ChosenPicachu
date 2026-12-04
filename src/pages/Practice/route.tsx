import {FC, ReactElement} from 'react';
import {useParams} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {Header, Listing, mainLook, PageError} from '@page';
import {Concern} from '@pages/Record/concerns';
import {Room as NoSuchRoom} from '@pages/NoRoom';
import {practiceTabListings} from './practice-tab-listings';
import {PracticePage} from './PracticePage';
import {practiceAddress} from './practiceAddress';

const listings: Record<Concern, Listing> = {
  'Structure': practiceTabListings.structure,
  'Presentation': practiceTabListings.presentation,
  'Behavior': practiceTabListings.behavior
};

type AddressedConcern = {
  whenShown: (show: (concern: Concern) => ReactElement) => ReactElement | null;
  shownOr: (show: (concern: Concern) => ReactElement, notShown: () => ReactElement) => ReactElement;
};

const addressed = (concern: Maybe<Concern>): AddressedConcern => ({
  whenShown: show => concern.map(show).orNull(),
  shownOr: (show, notShown) => concern.either(show, notShown)
});

const useAddressedConcern = (): AddressedConcern =>
  addressed(practiceAddress.concernFromSegment(useParams().concern));

const ConcernHeader: FC = () => useAddressedConcern().whenShown(concern =>
  <Header pageName={`Practice ${concern}`} listed={listings[concern]}/>);

export const ErrorBoundary: FC = () => <><ConcernHeader/><main className={mainLook}><PageError/></main></>;

export const Room: FC = () => useAddressedConcern().shownOr(
  concern => <><ConcernHeader/><main className={mainLook}><PracticePage concern={concern}/></main></>,
  () => <NoSuchRoom/>);
