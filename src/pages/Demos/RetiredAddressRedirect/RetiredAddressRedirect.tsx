import {FC, useEffect} from 'react';
import {createPath, Navigate, useLocation} from 'react-router';
import {Maybe, maybe, not, nothing} from '@ryandur/sand';
import {useHydration} from '@components';
import {decodedChoices, useCarriedAddress, useDecodedSearchParams} from '@navigation/searchParams';
import {movers} from '../movers';
import {retiredChoices} from './retiredChoices';
import {movedAddress} from './movedAddress';

export const RetiredAddressRedirect: FC = () => {
  const {pathname, hash, search} = useLocation();
  const namesAsWritten = new Set(new URLSearchParams(search).keys());
  const retiredInTheAddress = useDecodedSearchParams(retiredChoices.decoders);
  const decoded = decodedChoices.pickedFrom(retiredChoices.names, retiredInTheAddress);
  const written = useDecodedSearchParams(retiredChoices.asWritten);
  const carried = useCarriedAddress().without(retiredChoices.names);
  const hydrated = useHydration();
  const moved = movers
    .reduce((first: Maybe<string>, mover) =>
      first.or(() => mover.movedFrom(pathname, decoded, hash, namesAsWritten).map(createPath)), nothing())
    .map(place => carried.toward(place).address);
  const asksARetiredName = retiredChoices.names.some(name => not(maybe(written[name]).isNothing));
  const settling = hydrated && moved.isNothing && asksARetiredName;
  const {correctedWithout} = retiredInTheAddress;
  useEffect(() => {
    if (settling) correctedWithout(retiredChoices.names);
  }, [settling, correctedWithout]);
  return hydrated && movedAddress(moved).whenMoved(address => <Navigate replace to={address}/>);
};
