import {FC, MouseEvent, PropsWithChildren, useContext} from 'react';
import {is, Maybe, not} from '@ryandur/sand';
import {useMatch} from 'react-router';
import {Paths} from '@navigation';
import {CarriedLink, CarriedNavLink, linkClick} from '@navigation/carried-link';
import {addressQuery, usePlaceLeftIn} from '@navigation/search-params';
import {demoPages, DemoTopics, demoTab} from '@pages/Demos';
import {practiceAddress} from '@pages/Practice';
import {opening} from '@pages/Gallery';
import {addingLeaves} from '@pages/Users';
import {usePopoverClosing} from '@page';
import {siteNav} from './siteNav';
import {PageUnknown} from './PageUnknown';

const railPath = () => 'path rail-path bold attentive field void-dot-before reachable';

type PathLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly to: string;
}>;

const leftOnTheWay = (to: string): readonly string[] => to === Paths.users ? addingLeaves : [];

const PathLink: FC<PathLinkProps> = ({id, to, children}) => useContext(PageUnknown)
  ? <CarriedLink id={id} className={railPath()} to={to} leaving={leftOnTheWay(to)}>{children}</CarriedLink>
  : <CarriedNavLink id={id} className={railPath} to={to} leaving={leftOnTheWay(to)}>{children}</CarriedNavLink>;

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
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(useMatch({path: page, end: false})) && not(pageUnknown);
  const placeLeft = usePlaceLeftIn(page, addressIn[page]);
  return <CarriedLink id={id} className={railPath()} to={onThePage ? to : placeLeft.orElse(to)}
    aria-current={onThePage ? 'page' : undefined}>{children}</CarriedLink>;
};

const closedOnAPageChosen = (event: MouseEvent<HTMLElement>) => {
  const {target, currentTarget} = event;
  if (not(linkClick.opensElsewhere(event)) && target instanceof HTMLAnchorElement) currentTarget.hidePopover();
};

export const SideNav: FC = () => {
  const closesOnBackAndForwardAndPastAPhone = usePopoverClosing({pastAPhone: true});
  return <nav id={siteNav.id} popover="auto" className="side-nav phone-popover field backdrop-separated veiled"
    aria-label="site" onClick={closedOnAPageChosen} onBeforeToggle={closesOnBackAndForwardAndPastAPhone}>
    <PathLink id="navigate-home" to={Paths.home}>Home</PathLink>
    <PathLink id="navigate-record" to={Paths.record}>Record</PathLink>
    <TabbedPageLink id="navigate-practice" page={Paths.practice} to={practiceAddress.of('Structure')}>Practice</TabbedPageLink>
    <TabbedPageLink id="navigate-demos" page={Paths.demos} to={demoTab.address(DemoTopics.accordions)}>Demos</TabbedPageLink>
    <PathLink id="navigate-users" to={Paths.users}>Users</PathLink>
    <PathLink id="navigate-form"
      to={`${Paths.artGallery}${addressQuery.fromChoices({
        'gallery-page': opening.page,
        'gallery-size': opening.size,
        'gallery-tab': opening.museum
      })}`}>Gallery</PathLink>
    <PathLink id="navigate-games" to={Paths.games}>Games</PathLink>
    <a id="navigate-repo" className="path rail-path bold attentive field reachable" href={Paths.repo}
      rel="noopener noreferrer" target="_blank">Repo</a>
  </nav>;
};
