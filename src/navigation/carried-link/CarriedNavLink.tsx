import {FC} from 'react';
import {NavLink, NavLinkProps} from 'react-router';
import {useCarriedAddress} from '@navigation/search-params';

type Props = Omit<NavLinkProps, 'to'> & {to: string; leaving?: readonly string[]};

export const CarriedNavLink: FC<Props> = ({to, leaving = [], ...attributes}) =>
  <NavLink {...attributes} to={useCarriedAddress().without(leaving).toward(to).address}/>;
