import {FC, PropsWithChildren} from 'react';
import {useHref, useLinkClickHandler} from 'react-router';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import {useCarriedAddress} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {useFriends} from './useFriends';

type PageStepProps = PropsWithChildren<{readonly to: number; readonly isOff: boolean}>;

const pageLook = 'friends-page club-outlined rounded-corners paragraph reachable';

const offeredLook = classes.of(pageLook, 'club-dimmable card ink attentive');

const leftForAPage = [...chessPlaces.friendsPageNames, ...chessPlaces.friendsSearchNames];

const PageStep: FC<PageStepProps> = ({to, isOff, children}) => {
  const {search} = useFriends();
  const {address} = useCarriedAddress().without(leftForAPage).toward(chessPlaces.friends(to, search));
  const href = useHref(address);
  const goes = useLinkClickHandler<HTMLAnchorElement>(address, {preventScrollReset: true});
  return <a className={offeredLook} href={isOff ? undefined : href} role={isOff ? 'link' : undefined}
    aria-disabled={isOff || undefined} tabIndex={isOff ? -1 : undefined} onClick={isOff ? undefined : goes}>
    {children}</a>;
};

export const FriendPageLinks: FC = () => {
  const {search, opened: {page, last, numbers}} = useFriends();
  return last > 1 && <nav className="friends-pages" aria-label="Pages of your list">
    <PageStep to={page - 1} isOff={page === 1}>Previous</PageStep>
    <ol className="friends-page-numbers">
      {numbers.map(number => <li key={number}>
        <CarriedLink className={number === page ? classes.of(pageLook, 'club-ink-filled') : offeredLook}
          to={chessPlaces.friends(number, search)} leaving={leftForAPage} preventScrollReset
          aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined}>
          {number}</CarriedLink>
      </li>)}
    </ol>
    <PageStep to={page + 1} isOff={page === last}>Next</PageStep>
  </nav>;
};
