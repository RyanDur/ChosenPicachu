import {FC, PropsWithChildren} from 'react';
import './Recipe.css';

export const Want: FC<PropsWithChildren> = ({children}) =>
  <p className="step-want paragraph italic muted-ink">{children}</p>;
