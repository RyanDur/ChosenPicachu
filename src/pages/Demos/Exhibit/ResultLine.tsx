import {FC, PropsWithChildren, useId} from 'react';
import {classes} from '@components';

type Labeled = PropsWithChildren<{label: string; className?: string}>;

export const ResultLine: FC<Labeled> = ({label, className, children}) => {
  const labelId = useId();
  return <output aria-labelledby={labelId} className={classes.of('paragraph', className)}>
    <span id={labelId} className="bold">{label}</span> {children}
  </output>;
};
