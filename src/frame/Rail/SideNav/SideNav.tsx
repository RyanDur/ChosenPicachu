import {FC, PropsWithChildren} from 'react';
import {is, Maybe, not} from '@ryandur/sand';
import {useMatch} from 'react-router';
import {Paths} from '@navigation';
import {CarriedLink, CarriedNavLink, linkClick} from '@navigation/carriedLink';
import {addressQuery, usePlaceLeftIn} from '@navigation/searchParams';
import {demoPages} from '@pages/Demos';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {practiceAddress} from '@pages/Practice';
import {openingChoices} from '@pages/Gallery';
import {openingNames} from '@pages/Users';
import {usePopoverClosing} from '@page/popoverClosing';
import {useUnknownPage} from '../../useUnknownPage';
import {siteNav} from './siteNav';
import './SideNav.css';

type PathLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly to: string;
}>;

const namesDroppedFor = (to: string): readonly string[] => to === Paths.users ? openingNames : [];

const PathLink: FC<PathLinkProps> = ({id, to, children}) => useUnknownPage()
  ? <CarriedLink id={id} className="path rail-path bold attentive field void-dot-before reachable" to={to}
    leaving={namesDroppedFor(to)}>{children}</CarriedLink>
  : <CarriedNavLink id={id} className={() => 'path rail-path bold attentive field void-dot-before reachable'} to={to}
    leaving={namesDroppedFor(to)}>{children}</CarriedNavLink>;

type TabbedPage = Paths.practice | Paths.demos;

const addressIn: Record<TabbedPage, (placeLeft: string) => Maybe<string>> = {
  [Paths.practice]: practiceAddress.ofPlace,
  [Paths.demos]: demoPages.addressOfPlace
};

type TabbedPageLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly page: TabbedPage;
  readonly to: string;
}>;

const TabbedPageLink: FC<TabbedPageLinkProps> = ({id, page, to, children}) => {
  const pageUnknown = useUnknownPage();
  const isOnPage = is(useMatch({path: page, end: false})) && not(pageUnknown);
  const placeLeft = usePlaceLeftIn(page, addressIn[page]);
  return <CarriedLink id={id} className="path rail-path bold attentive field void-dot-before reachable"
    to={isOnPage ? to : placeLeft.orElse(to)} aria-current={isOnPage ? 'page' : undefined}>{children}</CarriedLink>;
};

export const SideNav: FC = () => {
  const closing = usePopoverClosing({closesPastPhone: true});
  return <nav id={siteNav.id} ref={closing.ref} popover="auto"
    className="side-nav phone-popover field backdrop-separated veiled" aria-label="site" onClick={linkClick.closesItsPopover}
    onBeforeToggle={closing.onBeforeToggle}>
    <PathLink id="navigate-home" to={Paths.home}>Home</PathLink>
    <PathLink id="navigate-record" to={Paths.record}>Record</PathLink>
    <TabbedPageLink id="navigate-practice" page={Paths.practice} to={practiceAddress.of('Structure')}>Practice</TabbedPageLink>
    <TabbedPageLink id="navigate-demos" page={Paths.demos} to={demoTab.address(Tabs.accordions)}>Demos</TabbedPageLink>
    <PathLink id="navigate-users" to={Paths.users}>Users</PathLink>
    <PathLink id="navigate-form"
      to={`${Paths.artGallery}${addressQuery.fromChoices({
        'gallery-page': openingChoices.page,
        'gallery-size': openingChoices.size,
        'gallery-tab': openingChoices.museum
      })}`}>Gallery</PathLink>
    <PathLink id="navigate-games" to={Paths.games}>Games</PathLink>
    <a id="navigate-repo" className="path rail-path bold attentive field reachable" href={Paths.repo}
      rel="noopener noreferrer" target="_blank">Repo</a>
  </nav>;
};
