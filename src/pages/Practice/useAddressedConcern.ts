import {ReactElement} from 'react';
import {useParams} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {Concern} from '@pages/Record/concerns';
import {practiceAddress} from './practiceAddress';

type AddressedConcern = {
  whenShown: (show: (concern: Concern) => ReactElement) => ReactElement | null;
  shownOr: (show: (concern: Concern) => ReactElement, notShown: () => ReactElement) => ReactElement;
};

const addressed = (concern: Maybe<Concern>): AddressedConcern => ({
  whenShown: show => concern.map(show).orNull(),
  shownOr: (show, notShown) => concern.either(show, notShown)
});

export const useAddressedConcern = (): AddressedConcern =>
  addressed(practiceAddress.concernFromSegment(useParams().concern));
