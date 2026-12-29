import {FC, useContext} from 'react';
import {renamedNames, useRenamedAddress} from '@navigation/searchParams';

export const RenamingAsWritten: FC = () => {
  useRenamedAddress(useContext(renamedNames.OldToNew));
  return null;
};
