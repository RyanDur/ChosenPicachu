import {FC} from 'react';
import {createSearchParams, useLocation} from 'react-router';
import {CarriedLink} from '@navigation/search-params';
import {readerSettings} from '../ReaderSettings';

const messyDesk = 'pie,bogus,pie,candles:day';

export const MessyDeskLink: FC = () => {
  const {pathname} = useLocation();
  return <CarriedLink className="signpost"
    to={`${pathname}?${createSearchParams({[readerSettings.deskParam]: messyDesk})}`} preventScrollReset>
    try <code className="monospaced">{messyDesk}</code>
  </CarriedLink>;
};
