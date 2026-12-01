import {FC, MouseEvent, PropsWithChildren, useContext} from 'react';
import {is, not} from '@ryandur/sand';
import {Link, NavLink, useMatch} from 'react-router';
import {Paths} from '@navigation';
import {addressQuery, useCarriedAddress} from '@navigation/search-params';
import {DemoTopics, demoTab} from '@pages/Demos';
import {practiceAddress} from '@pages/Practice';
import {opening} from '@pages/Gallery';
import {useAddingPlaces} from '@pages/Users';
import {siteNav} from './siteNav';
import {PageUnknown} from './PageUnknown';

const railPath = () => 'path rail-path bold attentive field void-dot-before reachable';

type RailLinkProps = PropsWithChildren<{readonly id: string; readonly to: string; readonly end?: boolean}>;

const PathLink: FC<RailLinkProps> = ({id, to, end, children}) => useContext(PageUnknown)
  ? <Link id={id} className={railPath()} to={to}>{children}</Link>
  : <NavLink id={id} className={railPath} to={to} end={end}>{children}</NavLink>;

const RailLink: FC<RailLinkProps> = ({to, ...link}) => <PathLink to={useCarriedAddress()(to)} {...link}/>;

const UsersLink: FC = () => <PathLink id="navigate-users" to={useAddingPlaces().adding}>Users</PathLink>;

type SectionLinkProps = PropsWithChildren<{readonly id: string; readonly page: string; readonly to: string}>;

const SectionLink: FC<SectionLinkProps> = ({id, page, to, children}) => {
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(useMatch({path: page, end: false})) && not(pageUnknown);
  return <Link id={id} className={railPath()} to={useCarriedAddress()(to)}
    aria-current={onThePage ? 'page' : undefined}>{children}</Link>;
};

const opensElsewhere = ({ctrlKey, metaKey, shiftKey}: MouseEvent<HTMLElement>): boolean =>
  ctrlKey || metaKey || shiftKey;

const closedOnAPageChosen = (event: MouseEvent<HTMLElement>) => {
  const {target, currentTarget} = event;
  if (not(opensElsewhere(event)) && target instanceof Element && target.closest('a')) currentTarget.hidePopover();
};

export const SideNav: FC = () =>
  <nav id={siteNav.id} popover="auto" className="side-nav phone-popover field backdrop-separated veiled" aria-label="site"
    onClick={closedOnAPageChosen}>
    <RailLink id="navigate-home" to={Paths.home} end>Home</RailLink>
    <RailLink id="navigate-record" to={Paths.record}>Record</RailLink>
    <SectionLink id="navigate-practice" page={Paths.practice} to={practiceAddress.of('Structure')}>Practice</SectionLink>
    <SectionLink id="navigate-demos" page={Paths.demos} to={demoTab.address(DemoTopics.accordions)}>Demos</SectionLink>
    <UsersLink/>
    <RailLink id="navigate-form"
      to={`${Paths.artGallery}${addressQuery.from({
        page: opening.page,
        size: opening.size,
        'gallery-tab': opening.museum
      })}`}>Gallery</RailLink>
    <RailLink id="navigate-games" to={Paths.games}>Games</RailLink>
    <a id="navigate-repo" className="path rail-path bold attentive field reachable" href={Paths.repo}
      rel="noopener noreferrer" target="_blank">Repo</a>
  </nav>;
