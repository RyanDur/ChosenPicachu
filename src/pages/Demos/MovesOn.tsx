import {FC, useEffect} from 'react';
import * as schema from 'schemawax';
import {createPath, Navigate, useLocation, useNavigate} from 'react-router';
import {Maybe, maybe, not, nothing} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useCarriedAddress, useDecodedSearchParams} from '@navigation/search-params';
import {movers} from './movers';
import {retiredChoices} from './retired-choices';
import {movedAddress} from './movedAddress';

const retiredAsWritten = Object.fromEntries(retiredChoices.names.map(name => [name, schema.string]));

export const MovesOn: FC = () => {
  const {pathname, hash} = useLocation();
  const asked = useDecodedSearchParams(retiredChoices.decoders);
  const written = useDecodedSearchParams(retiredAsWritten);
  const carried = useCarriedAddress().without(retiredChoices.names);
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const moved = movers
    .reduce((first: Maybe<string>, mover) =>
      first.or(() => mover.movedFrom(pathname, asked, hash).map(createPath)), nothing())
    .map(place => carried.toward(place).address);
  const asksARetiredName = retiredChoices.names.some(name => not(maybe(written[name]).isNothing));
  const settling = hydrated && moved.isNothing && asksARetiredName;
  const onThisPage = carried.toward(`${pathname}${hash}`).address;
  useEffect(() => {
    if (settling) void navigate(onThisPage, {replace: true, preventScrollReset: true});
  }, [settling, onThisPage, navigate]);
  return hydrated && movedAddress(moved).whenMoved(address => <Navigate replace to={address}/>);
};
