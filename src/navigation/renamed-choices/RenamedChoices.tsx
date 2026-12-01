import {FC, PropsWithChildren, useContext} from 'react';
import {renamedNames, useRenamedAddress} from '@navigation/search-params';

const RenamingAsWritten: FC = () => {
  useRenamedAddress(useContext(renamedNames.OldToNew));
  return null;
};

// sibling effects run in tree order, so the renaming goes first and a child's replace, read with the new names,
// lands after it
export const RenamedChoices: FC<PropsWithChildren<{renamed: ReadonlyMap<string, string>}>> = ({renamed, children}) =>
  <renamedNames.OldToNew.Provider value={renamed}><RenamingAsWritten/>{children}</renamedNames.OldToNew.Provider>;
