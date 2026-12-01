import {FC, useContext} from 'react';
import {renamedNames, useRenamedAddress} from '@navigation/search-params';

// sibling effects run in tree order, so as the provider's first child the renaming goes first, and a later child's
// replace, read with the new names, lands after it
export const RenamingAsWritten: FC = () => {
  useRenamedAddress(useContext(renamedNames.OldToNew));
  return null;
};
