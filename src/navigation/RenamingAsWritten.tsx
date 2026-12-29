import {FC} from 'react';
import {useRenamedAddress, useRenamedNames} from '@navigation/searchParams';

export const RenamingAsWritten: FC = () => {
  useRenamedAddress(useRenamedNames());
  return null;
};
