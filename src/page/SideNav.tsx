import {FC, MouseEvent, PropsWithChildren, useContext} from 'react';
import {is, not} from '@ryandur/sand';
import {Link, NavLink, useMatch} from 'react-router';
import {Paths} from '@navigation';
import {addressQuery, placesKept, useCarriedAddress, useSearchParamsOnceHydrated} from '@navigation/search-params';
import {DemoTopics, demoTab} from '@pages/Demos';
import {practiceAddress} from '@pages/Practice';
import {opening} from '@pages/Gallery';
import {useAddingPlaces} from '@pages/Users';
import {siteNav} from './siteNav';
import {PageUnknown} from './PageUnknown';
import {placesLeft} from './placesLeft';

const railPath = () => 'path rail-path bold attentive field void-dot-before reachable';

type RailLinkProps = PropsWithChildren<{readonly id: string; readonly to: string; readonly end?: boolean}>;

const PathLink: FC<RailLinkProps> = ({id, to, end, children}) => useContext(PageUnknown)
  ? <Link id={id} className={railPath()} to={to}>{children}</Link>
  : <NavLink id={id} className={railPath} to={to} end={end}>{children}</NavLink>;

type SectionLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly page: string;
  readonly opening: string;
  readonly leftAt: string;
}>;

const SectionLink: FC<SectionLinkProps> = ({id, page, opening, leftAt, children}) => {
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(useMatch({path: page, end: false})) && not(pageUnknown);
  return <Link id={id} className={railPath()} to={useCarriedAddress()(onThePage ? opening : leftAt)}
    aria-current={onThePage ? 'page' : undefined}>{children}</Link>;
};

const opensElsewhere = ({ctrlKey, metaKey, shiftKey}: MouseEvent<HTMLElement>): boolean =>
  ctrlKey || metaKey || shiftKey;

const closedOnAPageChosen = (event: MouseEvent<HTMLElement>) => {
  const {target, currentTarget} = event;
  if (not(opensElsewhere(event)) && target instanceof Element && target.closest('a')) currentTarget.hidePopover();
};

export const SideNav: FC = () => {
  const carried = useCarriedAddress();
  const shown = useSearchParamsOnceHydrated();
  const practiceOpening = practiceAddress.of('Structure');
  const demosOpening = demoTab.address(DemoTopics.accordions);
  const {adding} = useAddingPlaces();
  return <nav id={siteNav.id} popover="auto" className="side-nav phone-popover field backdrop-separated veiled"
    aria-label="site" onClick={closedOnAPageChosen}>
    <PathLink id="navigate-home" to={carried(Paths.home)} end>Home</PathLink>
    <PathLink id="navigate-record" to={carried(Paths.record)}>Record</PathLink>
    <SectionLink id="navigate-practice" page={Paths.practice} opening={practiceOpening}
      leftAt={placesKept.leftIn(Paths.practice, shown).mBind(placesLeft.inPractice).orElse(practiceOpening)}>
      Practice
    </SectionLink>
    <SectionLink id="navigate-demos" page={Paths.demos} opening={demosOpening}
      leftAt={placesKept.leftIn(Paths.demos, shown).mBind(placesLeft.inTheDemos).orElse(demosOpening)}>
      Demos
    </SectionLink>
    <PathLink id="navigate-users" to={adding}>Users</PathLink>
    <PathLink id="navigate-form"
      to={carried(`${Paths.artGallery}${addressQuery.from({
        'gallery-page': opening.page,
        'gallery-size': opening.size,
        'gallery-tab': opening.museum
      })}`)}>Gallery</PathLink>
    <PathLink id="navigate-games" to={carried(Paths.games)}>Games</PathLink>
    <a id="navigate-repo" className="path rail-path bold attentive field reachable" href={Paths.repo}
      rel="noopener noreferrer" target="_blank">Repo</a>
  </nav>;
};
