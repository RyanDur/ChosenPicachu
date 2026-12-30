import {FC, PropsWithChildren} from 'react';
import {classes} from '@components';

type Props = PropsWithChildren<{label: string; id?: string; className?: string}>;

export const ResultNote: FC<Props> = ({label, id, className, children}) =>
  <p id={id} className={classes.of('paragraph', className)}><span className="bold">{label}</span> {children}</p>;
