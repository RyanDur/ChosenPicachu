import {FC, useContext} from 'react';
import {renamedNames, useRenamedAddress} from '@navigation/search-params';

// React runs sibling effects in tree order
export const RenamingAsWritten: FC = () => {
  useRenamedAddress(useContext(renamedNames.OldToNew));
  return null;
};
