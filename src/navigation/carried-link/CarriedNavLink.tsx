import {FC} from 'react';
import {NavLink, NavLinkProps} from 'react-router';
import {CarriedAddress, useCarriedAddress} from '@navigation/search-params';

type Props = Omit<NavLinkProps, 'to'> & {to: string | CarriedAddress};

export const CarriedNavLink: FC<Props> = ({to, ...attributes}) =>
  <NavLink {...attributes} to={useCarriedAddress().addressOf(to)}/>;
