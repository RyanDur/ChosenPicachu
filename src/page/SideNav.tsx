import {FC, MouseEvent, PropsWithChildren, useContext} from 'react';
import {is, not} from '@ryandur/sand';
import {useMatch} from 'react-router';
import {Paths} from '@navigation';
import {
  addressQuery,
  CarriedAddress,
  CarriedLink,
  placesKept,
  useSearchParamsOnceHydrated
} from '@navigation/search-params';
import {DemoTopics, demoTab} from '@pages/Demos';
import {practiceAddress} from '@pages/Practice';
import {opening} from '@pages/Gallery';
import {useAddingPlaces} from '@pages/Users';
import {siteNav} from './siteNav';
import {PageUnknown} from './PageUnknown';
import {placesLeft} from './placesLeft';

const railPath = () => 'path rail-path bold attentive field void-dot-before reachable';

type PathLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly page: string;
  readonly to?: string | CarriedAddress;
  readonly end?: boolean;
}>;

const PathLink: FC<PathLinkProps> = ({id, page, to = page, end = false, children}) => {
  const matched = useMatch({path: page, end});
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(matched) && not(pageUnknown);
  return <CarriedLink id={id} className={railPath()} to={to}
    aria-current={onThePage ? 'page' : undefined}>{children}</CarriedLink>;
};

type SectionLinkProps = PropsWithChildren<{
  readonly id: string;
  readonly page: string;
  readonly opening: string;
  readonly leftAt: string;
}>;

const SectionLink: FC<SectionLinkProps> = ({id, page, opening, leftAt, children}) => {
  const pageUnknown = useContext(PageUnknown);
  const onThePage = is(useMatch({path: page, end: false})) && not(pageUnknown);
  return <CarriedLink id={id} className={railPath()} to={onThePage ? opening : leftAt}
    aria-current={onThePage ? 'page' : undefined}>{children}</CarriedLink>;
};

const opensElsewhere = ({ctrlKey, metaKey, shiftKey}: MouseEvent<HTMLElement>): boolean =>
  ctrlKey || metaKey || shiftKey;

const closedOnAPageChosen = (event: MouseEvent<HTMLElement>) => {
  const {target, currentTarget} = event;
  if (not(opensElsewhere(event)) && target instanceof Element && target.closest('a')) currentTarget.hidePopover();
};

export const SideNav: FC = () => {
  const shown = useSearchParamsOnceHydrated();
  const practiceOpening = practiceAddress.of('Structure');
  const demosOpening = demoTab.address(DemoTopics.accordions);
  const {adding} = useAddingPlaces();
  return <nav id={siteNav.id} popover="auto" className="side-nav phone-popover field backdrop-separated veiled"
    aria-label="site" onClick={closedOnAPageChosen}>
    <PathLink id="navigate-home" page={Paths.home} end>Home</PathLink>
    <PathLink id="navigate-record" page={Paths.record}>Record</PathLink>
    <SectionLink id="navigate-practice" page={Paths.practice} opening={practiceOpening}
      leftAt={placesKept.leftIn(Paths.practice, shown).mBind(placesLeft.inPractice).orElse(practiceOpening)}>
      Practice
    </SectionLink>
    <SectionLink id="navigate-demos" page={Paths.demos} opening={demosOpening}
      leftAt={placesKept.leftIn(Paths.demos, shown).mBind(placesLeft.inTheDemos).orElse(demosOpening)}>
      Demos
    </SectionLink>
    <PathLink id="navigate-users" page={Paths.users} to={adding}>Users</PathLink>
    <PathLink id="navigate-form" page={Paths.artGallery}
      to={`${Paths.artGallery}${addressQuery.from({
        'gallery-page': opening.page,
        'gallery-size': opening.size,
        'gallery-tab': opening.museum
      })}`}>Gallery</PathLink>
    <PathLink id="navigate-games" page={Paths.games}>Games</PathLink>
    <a id="navigate-repo" className="path rail-path bold attentive field reachable" href={Paths.repo}
      rel="noopener noreferrer" target="_blank">Repo</a>
  </nav>;
};
