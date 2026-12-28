import {FC, ReactElement, useEffect} from 'react';
import {useLocation} from 'react-router';
import {classes, useHydrated} from '@components';
import {has, maybe, not, notEmpty} from '@ryandur/sand';
import {CarriedLink} from '@navigation/carried-link';
import {tabListLook, tabLook, tabsLook} from '@navigation/Tabs';
import {loadingLook} from '@components/Loading';
import {unions} from '@components/unions';
import {ArtGallery} from '@pages/Gallery/Art';
import {Source} from '@pages/Gallery/source';
import {museums} from '@pages/Gallery/museums';
import missingWall from '../../assets/icons/missing-wall.svg?url';
import {standInLook} from '@pages/Gallery/standInLook';
import {opening} from '@pages/Gallery/opening';
import {useGallery, useKnownDoors} from '@pages/Gallery/Context';
import {Doors, doors} from '@pages/Gallery/doors';
import './ArtGalleryPage.css';

const settledIn = (doors: Doors): boolean => museums.all.every(({param}) => doors[param] !== 'unknown');

type Shown =
  | {readonly type: 'wall'}
  | {readonly type: 'noMuseumOpen'}
  | {readonly type: 'movingToAnOpenMuseum'; readonly museum: Source}
  | {readonly type: 'loading'};

const shownFor = (known: Doors, museum?: Source): Shown => {
  const open = doors.openIn(known);
  if (open.some(({param}) => param === museum)) return {type: 'wall'};
  if (not(settledIn(known))) return {type: 'loading'};
  return maybe(open[0])
    .map(({param}): Shown => ({type: 'movingToAnOpenMuseum', museum: param}))
    .orElse<Shown>({type: 'noMuseumOpen'});
};

export const ArtGalleryPage: FC = () => {
  const known = useKnownDoors();
  const {'gallery-tab': museum, keep, addressWith} = useGallery();
  const {pathname} = useLocation();
  const hydrated = useHydrated();

  const open = doors.openIn(known);
  const shown = shownFor(known, museum);
  const movingTo = shown.type === 'movingToAnOpenMuseum' ? shown.museum : undefined;

  useEffect(() => {
    if (hydrated && has(movingTo)) keep({'gallery-tab': movingTo}, {replace: true});
  }, [hydrated, movingTo, keep]);

  return <>
    {notEmpty(open) && <nav aria-label="museums" className={classes.of(tabsLook, 'museum-tabs')}>
      <ul className={tabListLook}>
        {open.map(({param, display}) => <li key={param} className={tabLook}>
          <CarriedLink className="path" preventScrollReset aria-current={param === museum ? 'page' : undefined}
            to={addressWith({
              'gallery-tab': param,
              'gallery-page': param === museum ? undefined : opening.page
            }, pathname)}>{display}</CarriedLink>
        </li>)}
      </ul>
    </nav>}
    {unions.caseOf(shown, {
      wall: (): ReactElement => <ArtGallery/>,
      noMuseumOpen: (): ReactElement => <img className={standInLook} src={missingWall} alt="no museum is open"/>,
      movingToAnOpenMuseum: (): ReactElement => <progress className={loadingLook} aria-label="loading gallery"/>,
      loading: (): ReactElement => <progress className={loadingLook} aria-label="loading gallery"/>
    })}
  </>;
};
