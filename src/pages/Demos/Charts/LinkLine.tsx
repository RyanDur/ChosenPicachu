import {FC} from 'react';
import {useHref} from 'react-router';
import {CarriedLink} from '@navigation/carried-link';
import {useCarriedAddress} from '@navigation/search-params';
import {useDeskLink} from './useDeskLink';
import {useDeskAddress} from './useDeskAddress';

export const LinkLine: FC = () => {
  const {to, leaving} = useDeskAddress();
  const link = useDeskLink().orElse(useHref(useCarriedAddress().without(leaving).toward(to).address));
  return <>
    <dt className="desk-term bold">The link to this desk:</dt> <dd className="desk-says">
      <CarriedLink className="broken-anywhere signpost" to={to} leaving={leaving} preventScrollReset>{link}</CarriedLink>. Anyone who opens it sees
      these charts in this order. So does a bookmark of it.
    </dd>
  </>;
};
