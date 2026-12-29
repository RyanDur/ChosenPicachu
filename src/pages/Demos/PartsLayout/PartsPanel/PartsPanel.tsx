import {FC, PropsWithChildren} from 'react';
import {PartsList} from './PartsList';
import {partsListId} from '../partsListId';
import './PartsIndex.css';
import '../../PartsLayout.css';

export const PartsPanel: FC<PropsWithChildren> = ({children}) =>
  <section className="parts-panel">
    {children}
    <nav id={partsListId} aria-label="Parts" className="parts-index"><PartsList/></nav>
  </section>;
