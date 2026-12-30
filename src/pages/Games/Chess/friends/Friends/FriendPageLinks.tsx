import {FC, PropsWithChildren} from 'react';
import {useHref, useLinkClickHandler} from 'react-router';
import {CarriedLink} from '@navigation/carriedLink';
import {useCarriedAddress} from '@navigation/searchParams';
import {useIsPhone} from '@page/pageWindow';
import {chessPlaces} from '../../chessAddress';
import {useFriends} from '../knownFriends';

type PageStepProps = PropsWithChildren<{readonly to: string; readonly isOff: boolean}>;

const namesDroppedForPage = [...chessPlaces.friendsPageNames, ...chessPlaces.friendsSearchNames];

const PageStep: FC<PageStepProps> = ({to, isOff, children}) => {
  const {address} = useCarriedAddress().without(namesDroppedForPage).toward(to);
  const href = useHref(address);
  const goes = useLinkClickHandler<HTMLAnchorElement>(address, {preventScrollReset: true});
  return <a className="friends-page club-field club-dimmable ink attentive" href={isOff ? undefined : href} role={isOff ? 'link' : undefined}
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
        <CarriedLink className={number === page ? 'friends-page club-field club-ink-filled' : 'friends-page club-field club-dimmable ink attentive'}
          to={opens(number, search)} leaving={namesDroppedForPage} preventScrollReset
          aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined}>
          {number}</CarriedLink>
      </li>)}
    </ol>
    <PageStep to={opens(page + 1, search)} isOff={page === last}>Next</PageStep>
  </nav>;
};
