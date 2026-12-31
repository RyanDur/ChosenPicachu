import {FC, useEffect} from 'react';
import {createPath, Navigate, useLocation} from 'react-router';
import {Maybe, maybe, not, nothing} from '@ryandur/sand';
import {useHydration} from '@components';
import {decodedChoices, useCarriedAddress, useDecodedSearchParams} from '@navigation/searchParams';
import {tabOldLinks} from './tabOldLinks';
import {allRetiredChoices} from './allRetiredChoices';
import {readerDestination} from './readerDestination';

export const RetiredAddressRedirect: FC = () => {
  const {pathname, hash, search} = useLocation();
  const namesAsWritten = new Set(new URLSearchParams(search).keys());
  const decodedRetiredChoices = useDecodedSearchParams(allRetiredChoices.decoders);
  const decoded = decodedChoices.pickedFrom(allRetiredChoices.names, decodedRetiredChoices);
  const written = useDecodedSearchParams(allRetiredChoices.asWritten);
  const carried = useCarriedAddress().without(allRetiredChoices.names);
  const hydrated = useHydration();
  const destination = readerDestination(tabOldLinks
    .reduce((first: Maybe<string>, oldLinks) =>
      first.or(() => oldLinks.movedFrom(pathname, decoded, hash, namesAsWritten).map(createPath)), nothing())
    .map(place => carried.toward(place).address));
  const hasRetiredName = allRetiredChoices.names.some(name => not(maybe(written[name]).isNothing));
  const settling = hydrated && destination.stays && hasRetiredName;
  const {correctedWithout} = decodedRetiredChoices;
  useEffect(() => {
    if (settling) correctedWithout(allRetiredChoices.names);
  }, [settling, correctedWithout]);
  return hydrated && destination.whenLeaving(address => <Navigate replace to={address}/>);
};
