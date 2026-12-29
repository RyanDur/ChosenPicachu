import {FC, PropsWithChildren} from 'react';
import {PartsHead} from './PartsHead';
import {PartsPanel} from './PartsPanel';
import '../PartsLayout.css';

export const PartsLayout: FC<PropsWithChildren> = ({children}) => <>
  <PartsHead/>
  <PartsPanel/>
  <section className="beside-the-parts">{children}</section>
</>;
