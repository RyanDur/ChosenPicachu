import {FC} from 'react';
import {Navigate, Path} from 'react-router';
import {Maybe} from '@ryandur/sand';
import {useHydrated} from '@components';

export const MovesOn: FC<{to: Maybe<Path>}> = ({to}) => {
  const hydrated = useHydrated();
  return to.either(place => hydrated && <Navigate replace to={place}/>, () => null);
};
