import {FC, PropsWithChildren} from 'react';

type Labeled = PropsWithChildren<{label: string}>;

export const ResultNote: FC<Labeled> = ({label, children}) =>
  <p className="paragraph"><span className="bold">{label}</span> {children}</p>;
