import {FC, PropsWithChildren} from 'react';
import {renamedNames} from './renamed-names';
import {useRenamedAddress} from './useRenamedAddress';

type Renaming = PropsWithChildren<{renamed: ReadonlyMap<string, string>}>;

export const RenamedChoices: FC<Renaming> = ({renamed, children}) => {
  useRenamedAddress(renamed);
  return <renamedNames.Given.Provider value={renamed}>{children}</renamedNames.Given.Provider>;
};
