import {FC, PropsWithChildren} from 'react';
import {useHref, useLinkClickHandler} from 'react-router';
import {classes} from '@components';
import {CarriedLink} from '@navigation/carried-link';
import {useCarriedAddress} from '@navigation/search-params';
import {chessPlaces} from '../chessPlaces';
import {useFriends} from './useFriends';

type PageStepProps = PropsWithChildren<{readonly to: number; readonly isOff: boolean}>;

const look = 'friends-page club-outlined rounded-corners paragraph reachable';

const offered = classes.of(look, 'club-dimmable card ink attentive');

const PageStep: FC<PageStepProps> = ({to, isOff, children}) => {
  const {address} = useCarriedAddress().without(chessPlaces.tabNames).toward(chessPlaces.friends(to));
  const href = useHref(address);
  const goes = useLinkClickHandler<HTMLAnchorElement>(address, {preventScrollReset: true});
  return <a className={offered} href={isOff ? undefined : href} role={isOff ? 'link' : undefined}
    aria-disabled={isOff || undefined} tabIndex={isOff ? -1 : undefined} onClick={isOff ? undefined : goes}>
    {children}</a>;
};

export const FriendPageLinks: FC = () => {
  const {opened: {page, pages}} = useFriends();
  return pages.length > 1 && <nav className="friends-pages" aria-label="Pages of your list">
    <PageStep to={page - 1} isOff={page === 1}>Previous</PageStep>
    <ol className="friends-page-numbers">
      {pages.map(number => <li key={number}>
        <CarriedLink className={number === page ? classes.of(look, 'club-ink-filled') : offered}
          to={chessPlaces.friends(number)} leaving={chessPlaces.tabNames} preventScrollReset
          aria-label={`Page ${number}`} aria-current={number === page ? 'page' : undefined}>
          {number}</CarriedLink>
      </li>)}
    </ol>
    <PageStep to={page + 1} isOff={page === pages.length}>Next</PageStep>
  </nav>;
};
