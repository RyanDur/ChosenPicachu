import {FC, useContext} from 'react';
import {renamedNames, useRenamedAddress} from '@navigation/search-params';

export const RenamingAsWritten: FC = () => {
  useRenamedAddress(useContext(renamedNames.OldToNew));
  return null;
};
