import {FC, PropsWithChildren} from 'react';
import {Link} from 'react-router';
import {PropsWithClassName} from '@components';
import {useCarriedAddress} from './useCarriedAddress';

export const CarriedLink: FC<PropsWithClassName<PropsWithChildren<{to: string}>>> = ({to, className, children}) =>
  <Link className={className} to={useCarriedAddress()(to)}>{children}</Link>;
