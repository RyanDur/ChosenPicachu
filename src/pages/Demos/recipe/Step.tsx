import {FC, PropsWithChildren, useId} from 'react';
import {has} from '@ryandur/sand';
import {classes} from '@components';
import {StepHeadingId} from './stepHeadingId';
import '../story-steps.css';

type Props = PropsWithChildren<{
  className: 'shadow-badge-before' | 'mint-badge-before';
  id?: string;
}>;

export const Step: FC<Props> = ({className, id, children}) =>
  <li className={classes.of('step badge-before', className)} id={id} tabIndex={has(id) ? -1 : undefined}>
    <StepHeadingId value={useId()}>{children}</StepHeadingId>
  </li>;
