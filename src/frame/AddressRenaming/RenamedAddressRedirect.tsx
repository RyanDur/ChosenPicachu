import {FC} from 'react';
import {useRenamedAddress, useRenamedNames} from '@navigation/searchParams';

export const RenamedAddressRedirect: FC = () => {
  useRenamedAddress(useRenamedNames());
  return null;
};
