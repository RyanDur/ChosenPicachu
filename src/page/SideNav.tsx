import {FC, MouseEvent, PropsWithChildren, useContext} from 'react';
import {is, not} from '@ryandur/sand';
import {useMatch} from 'react-router';
import {Paths} from '@navigation';
import {CarriedLink} from '@navigation/carried-link';
import {addressQuery, CarriedAddress} from '@navigation/search-params';
import {DemoTopics, demoTab} from '@pages/Demos';
import {practiceAddress} from '@pages/Practice';
import {opening} from '@pages/Gallery';
import {useAddingPlaces} from '@pages/Users';
import {siteNav} from './siteNav';
import {PageUnknown} from './PageUnknown';
import {usePlaceLeftIn} from './usePlaceLeftIn';

const railPath = () => 'path rail-path bold attentive field void-dot-before reachable';

type PathLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly to: string | CarriedAddress;
  readonly end?: boolean;
}>;

const pathOf = (to: string | CarriedAddress): string => (typeof to === 'string' ? to : to.address).split(/[?#]/)[0];

const PathLink: FC<PathLinkProps> = ({id, to, end = false, children}) => {
  const matched = useMatch({path: pathOf(to), end});
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(matched) && not(pageUnknown);
  return <CarriedLink id={id} className={railPath()} to={to}
    aria-current={onThePage ? 'page' : undefined}>{children}</CarriedLink>;
};

type SectionLinkProps = PropsWithChildren<{readonly id: string; readonly page: string; readonly to: string}>;

const SectionLink: FC<SectionLinkProps> = ({id, page, to, children}) => {
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(useMatch({path: page, end: false})) && not(pageUnknown);
  const placeLeft = usePlaceLeftIn(page);
  return <CarriedLink id={id} className={railPath()} to={onThePage ? to : placeLeft.orElse(to)}
    aria-current={onThePage ? 'page' : undefined}>{children}</CarriedLink>;
};

const opensElsewhere = ({ctrlKey, metaKey, shiftKey}: MouseEvent<HTMLElement>): boolean =>
  ctrlKey || metaKey || shiftKey;

const closedOnAPageChosen = (event: MouseEvent<HTMLElement>) => {
  const {target, currentTarget} = event;
  if (not(opensElsewhere(event)) && target instanceof Element && target.closest('a')) currentTarget.hidePopover();
};

export const SideNav: FC = () => {
  const {adding} = useAddingPlaces();
  return <nav id={siteNav.id} popover="auto" className="side-nav phone-popover field backdrop-separated veiled"
    aria-label="site" onClick={closedOnAPageChosen}>
    <PathLink id="navigate-home" to={Paths.home} end>Home</PathLink>
    <PathLink id="navigate-record" to={Paths.record}>Record</PathLink>
    <SectionLink id="navigate-practice" page={Paths.practice} to={practiceAddress.of('Structure')}>Practice</SectionLink>
    <SectionLink id="navigate-demos" page={Paths.demos} to={demoTab.address(DemoTopics.accordions)}>Demos</SectionLink>
    <PathLink id="navigate-users" to={adding}>Users</PathLink>
    <PathLink id="navigate-form"
      to={`${Paths.artGallery}${addressQuery.from({
        'gallery-page': opening.page,
        'gallery-size': opening.size,
        'gallery-tab': opening.museum
      })}`}>Gallery</PathLink>
    <PathLink id="navigate-games" to={Paths.games}>Games</PathLink>
    <a id="navigate-repo" className="path rail-path bold attentive field reachable" href={Paths.repo}
      rel="noopener noreferrer" target="_blank">Repo</a>
  </nav>;
};
