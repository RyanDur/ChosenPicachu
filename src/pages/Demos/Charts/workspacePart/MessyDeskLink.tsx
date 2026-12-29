import {FC} from 'react';
import {createSearchParams, useLocation} from 'react-router';
import {CarriedLink} from '@navigation/carriedLink';
import {BreakableWords} from '../../BreakableWords';
import {readerSettings} from '../../readerSettings';

const messyDesk = 'pie,bogus,pie,candles:day';

export const MessyDeskLink: FC = () => {
  const {pathname} = useLocation();
  return <CarriedLink className="signpost"
    to={`${pathname}?${createSearchParams({[readerSettings.deskParam]: messyDesk})}`} preventScrollReset>
    try <code className="monospaced"><BreakableWords sign="," words={messyDesk}/></code>
  </CarriedLink>;
};
