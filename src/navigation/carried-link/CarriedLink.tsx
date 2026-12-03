import {FC} from 'react';
import {Link, LinkProps} from 'react-router';
import {CarriedAddress, useCarriedAddress} from '@navigation/search-params';

type Props = Omit<LinkProps, 'to'> & {to: string | CarriedAddress};

export const CarriedLink: FC<Props> = ({to, ...attributes}) => {
  const carried = useCarriedAddress();
  return <Link {...attributes} to={(typeof to === 'string' ? carried.toward(to) : to).address}/>;
};
