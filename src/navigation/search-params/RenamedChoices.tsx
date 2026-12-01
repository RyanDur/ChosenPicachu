import {FC, PropsWithChildren} from 'react';
import {renamedNames} from './renamed-names';
import {useRenamedAddress} from './useRenamedAddress';

type Renamed = {renamed: ReadonlyMap<string, string>};

const Renaming: FC<Renamed> = ({renamed}) => {
  useRenamedAddress(renamed);
  return null;
};

// sibling effects run in tree order, so the renaming goes first and a child's replace, read with the new names,
// lands after it; it sits outside the provider because under it the old names already read as new
export const RenamedChoices: FC<PropsWithChildren<Renamed>> = ({renamed, children}) => <>
  <Renaming renamed={renamed}/>
  <renamedNames.Given.Provider value={renamed}>{children}</renamedNames.Given.Provider>
</>;
