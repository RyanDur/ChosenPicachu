import {FC, PropsWithChildren} from 'react';
import {PartsHead} from './PartsHead';
import {PartsPanel} from './PartsPanel';
import './PageWithParts.css';

export const PageWithParts: FC<PropsWithChildren> = ({children}) => <>
  <PartsHead/>
  <PartsPanel/>
  <section className="beside-the-parts">{children}</section>
</>;
