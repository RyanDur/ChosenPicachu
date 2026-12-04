import {FC, PropsWithChildren} from 'react';
import {Exhibit, ExhibitFoot} from '../Exhibit';

export const ThreeItemsToPutInOrder: FC<PropsWithChildren> = ({children}) =>
  <Exhibit name="Three items to put in order">
    {children}
    <ExhibitFoot>
      <strong className="bold">Three items.</strong> Drag one by its grip, or focus the grip and use the left and
      right arrows.
    </ExhibitFoot>
  </Exhibit>;
