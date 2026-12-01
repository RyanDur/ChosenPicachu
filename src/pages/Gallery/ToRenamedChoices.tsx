import {FC, PropsWithChildren} from 'react';
import {useRenamedAddress} from '@navigation/search-params';

const renamed: ReadonlyMap<string, string> = new Map([['tab', 'gallery-tab']]);

export const ToRenamedChoices: FC<PropsWithChildren> = ({children}) => {
  const stillRenaming = useRenamedAddress(renamed);
  return stillRenaming ? null : children;
};
