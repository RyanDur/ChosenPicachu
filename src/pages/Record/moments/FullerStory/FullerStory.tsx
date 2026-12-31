import {FC, PropsWithChildren} from 'react';
import './FullerStory.css';

export const FullerStory: FC<PropsWithChildren> = ({children}) =>
  <details className="fuller-story" name="record">
    <summary className="fold-bar caption">the fuller story</summary>
    {children}
  </details>;
