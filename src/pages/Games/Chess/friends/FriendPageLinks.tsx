import {FC, PropsWithChildren} from 'react';
import {useHref, useLinkClickHandler} from 'react-router';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import {useCarriedAddress} from '@navigation/search-params';
import {useIsPhone} from '@page/thePage';
import {chessPlaces} from '../chessPlaces';
import {useFriends} from './useFriends';

type PageStepProps = PropsWithChildren<{readonly to: string; readonly isOff: boolean}>;

const pageLook = 'friends-page club-outlined rounded-corners paragraph reachable';

const offeredLook = classes.of(pageLook, 'club-dimmable card ink attentive');

const leftForAPage = [...chessPlaces.friendsPageNames, ...chessPlaces.friendsSearchNames];

const PageStep: FC<PageStepProps> = ({to, isOff, children}) => {
  const {address} = useCarriedAddress().without(leftForAPage).toward(to);
  const href = useHref(address);
  const goes = useLinkClickHandler<HTMLAnchorElement>(address, {preventScrollReset: true});
  return <a className={offeredLook} href={isOff ? undefined : href} role={isOff ? 'link' : undefined}
    aria-disabled={isOff || undefined} tabIndex={isOff ? -1 : undefined} onClick={isOff ? undefined : goes}>
    {children}</a>;
};

export const FriendPageLinks: FC = () => {
  const {search, opened: {page, last, numbers}} = useFriends();
  const opens = useIsPhone() ? chessPlaces.toFriendsList : chessPlaces.friends;
  return last > 1 && <nav className="friends-pages" aria-label="Pages of your list">
    <PageStep to={opens(page - 1, search)} isOff={page === 1}>Previous</PageStep>
    <ol className="friends-page-numbers">
      {numbers.map(number => <li key={number}>
        <CarriedLink className={number === page ? classes.of(pageLook, 'club-ink-filled') : offeredLook}
          to={opens(number, search)} leaving={leftForAPage} preventScrollReset
          aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined}>
          {number}</CarriedLink>
      </li>)}
    </ol>
    <PageStep to={opens(page + 1, search)} isOff={page === last}>Next</PageStep>
  </nav>;
};
