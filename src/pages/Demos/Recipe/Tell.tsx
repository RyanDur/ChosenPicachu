import {FC, PropsWithChildren} from 'react';
import './Recipe.css';

export const Tell: FC<PropsWithChildren> = ({children}) =>
  <p className="approach paragraph">{children}</p>;
