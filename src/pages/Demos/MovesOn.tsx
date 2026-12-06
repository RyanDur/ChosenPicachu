import {FC, useEffect} from 'react';
import {createPath, Navigate, useLocation} from 'react-router';
import {Maybe, maybe, not, nothing} from '@ryandur/sand';
import {useHydrated} from '@components';
import {choicesAsWritten, decodedChoices, useCarriedAddress, useDecodedSearchParams} from '@navigation/search-params';
import {movers} from './movers';
import {retiredChoices} from './retired-choices';
import {movedAddress} from './movedAddress';

export const MovesOn: FC = () => {
  const {pathname, hash} = useLocation();
  const asked = useDecodedSearchParams(retiredChoices.decoders);
  const retired = decodedChoices.pickedFrom(retiredChoices.names, asked);
  const written = useDecodedSearchParams(choicesAsWritten.decodersOf(retiredChoices.names));
  const carried = useCarriedAddress().without(retiredChoices.names);
  const hydrated = useHydrated();
  const moved = movers
    .reduce((first: Maybe<string>, mover) =>
      first.or(() => mover.movedFrom(pathname, retired, hash).map(createPath)), nothing())
    .map(place => carried.toward(place).address);
  const asksARetiredName = retiredChoices.names.some(name => not(maybe(written[name]).isNothing));
  const settling = hydrated && moved.isNothing && asksARetiredName;
  const {correctedWithout} = asked;
  useEffect(() => {
    if (settling) correctedWithout(retiredChoices.names);
  }, [settling, correctedWithout]);
  return hydrated && movedAddress(moved).whenMoved(address => <Navigate replace to={address}/>);
};
