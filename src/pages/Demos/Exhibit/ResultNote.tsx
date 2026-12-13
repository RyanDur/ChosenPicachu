import {FC, PropsWithChildren} from 'react';

type Labeled = PropsWithChildren<{label: string; id?: string}>;

export const ResultNote: FC<Labeled> = ({label, id, children}) =>
  <p id={id} className="paragraph"><span className="bold">{label}</span> {children}</p>;
