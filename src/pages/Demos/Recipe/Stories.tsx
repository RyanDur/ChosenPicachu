import {FC, PropsWithChildren} from 'react';
import './Recipe.css';

export const Stories: FC<PropsWithChildren> = ({children}) =>
  <ol className="arcs">{children}</ol>;
