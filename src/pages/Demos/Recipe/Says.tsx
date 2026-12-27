import {FC, PropsWithChildren} from 'react';
import './Recipe.css';

export const Says: FC<PropsWithChildren> = ({children}) =>
  <p className="step-says paragraph">{children}</p>;
