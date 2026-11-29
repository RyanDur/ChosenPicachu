import {FC, PropsWithChildren} from 'react';

export const PartLeadIn: FC<PropsWithChildren> = ({children}) =>
  <header className="tab-introduction">{children}</header>;
