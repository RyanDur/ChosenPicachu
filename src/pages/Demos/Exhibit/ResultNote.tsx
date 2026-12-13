import {FC, PropsWithChildren} from 'react';
import {classes} from '@components';

type Labeled = PropsWithChildren<{label: string; id?: string; className?: string}>;

export const ResultNote: FC<Labeled> = ({label, id, className, children}) =>
  <p id={id} className={classes.of('paragraph', className)}><span className="bold">{label}</span> {children}</p>;
