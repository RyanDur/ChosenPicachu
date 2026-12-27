import {FC, Ref} from 'react';
import {Link, LinkProps} from 'react-router';
import {useCarriedAddress} from '@navigation/search-params';

type Props = Omit<LinkProps, 'to'> & {to: string; leaving?: readonly string[]; ref?: Ref<HTMLAnchorElement>};

export const CarriedLink: FC<Props> = ({to, leaving = [], ...attributes}) =>
  <Link {...attributes} to={useCarriedAddress().without(leaving).toward(to).address}/>;
