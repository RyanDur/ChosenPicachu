import {FC} from 'react';
import {Navigate} from 'react-router';
import {useHydrated} from '@components';
import {MovedAddress} from './moved-address';

export const MovesOn: FC<{to: MovedAddress}> = ({to}) => {
  const hydrated = useHydrated();
  return hydrated && to.whenMoved(place => <Navigate replace to={place}/>);
};
