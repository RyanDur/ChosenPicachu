import {FC} from 'react';
import {Link, useLocation} from 'react-router';
import {addressQuery, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {readerSettings} from '../ReaderSettings';

const messyDesk = 'pie,bogus,pie,candles:day';

export const MessyDeskLink: FC = () => {
  const [shown] = useSearchParamsOnceHydrated();
  const {pathname} = useLocation();
  const kept = readerSettings.keptFrom(shown);
  kept.set(readerSettings.deskParam, messyDesk);
  return <Link className="signpost" to={`${pathname}${addressQuery.from(kept)}`} preventScrollReset>
    try <code className="monospaced">{messyDesk}</code>
  </Link>;
};
