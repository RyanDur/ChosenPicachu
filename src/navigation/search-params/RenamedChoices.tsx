import {FC, PropsWithChildren} from 'react';
import {renamedNames} from './renamed-names';
import {useRenamedAddress} from './useRenamedAddress';

type Renamed = {renamed: ReadonlyMap<string, string>};

const RenamingAsWritten: FC<Renamed> = ({renamed}) => {
  useRenamedAddress(renamed);
  return null;
};

// sibling effects run in tree order, so the renaming goes first and a child's replace, read with the new names,
// lands after it
export const RenamedChoices: FC<PropsWithChildren<Renamed>> = ({renamed, children}) => <>
  <RenamingAsWritten renamed={renamed}/>
  <renamedNames.OldToNew.Provider value={renamed}>{children}</renamedNames.OldToNew.Provider>
</>;
