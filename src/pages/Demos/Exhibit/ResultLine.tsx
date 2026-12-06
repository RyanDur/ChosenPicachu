import {FC, PropsWithChildren, useId} from 'react';
import {classes} from '@components';

type Labeled = PropsWithChildren<{label: string; id?: string; className?: string}>;

export const ResultLine: FC<Labeled> = ({label, id, className, children}) => {
  const labelId = useId();
  return <output id={id} aria-labelledby={labelId} className={classes.of('paragraph', className)}>
    <span id={labelId} className="bold">{label}</span> {children}
  </output>;
};
