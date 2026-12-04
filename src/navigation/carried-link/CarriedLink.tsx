import {FC} from 'react';
import {Link, LinkProps} from 'react-router';
import {CarriedAddress, useCarriedAddress} from '@navigation/search-params';

type Props = Omit<LinkProps, 'to'> & {to: string | CarriedAddress};

export const CarriedLink: FC<Props> = ({to, ...attributes}) =>
  <Link {...attributes} to={useCarriedAddress().addressOf(to)}/>;
