import {FC, ReactElement, useEffect} from 'react';
import {useLocation} from 'react-router';
import {useHydrated} from '@components';
import {has, maybe, not, notEmpty} from '@ryandur/sand';
import {Tabs} from '@navigation/Tabs';
import {loadingLook} from '@components/Loading';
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

const theWall = ({type}: Shown) => ({
  drawn: (cases: Record<Shown['type'], () => ReactElement>): ReactElement => cases[type]()
});

export const ArtGalleryPage: FC = () => {
  const known = useKnownDoors();
  const {'gallery-tab': museum, keep, addressWith} = useGallery();
  const {pathname} = useLocation();
  const hydrated = useHydrated();

  const open = doors.openIn(known);
  const shown = shownFor(known, museum);
  const movingTo = shown.type === 'movingToAnOpenMuseum' ? shown.museum : undefined;

  useEffect(() => {
    if (hydrated && has(movingTo)) keep({'gallery-tab': movingTo}, {replace: true, flushSync: false});
  }, [hydrated, movingTo, keep]);

  return <>
    {notEmpty(open) && <Tabs label="museums" className="museum-tabs" current={museum}
      tabs={open.map(door => ({...door, to: addressWith({
        'gallery-tab': door.param,
        'gallery-page': door.param === museum ? undefined : opening.page
      }, pathname)}))}/>}
    {theWall(shown).drawn({
      wall: (): ReactElement => <ArtGallery/>,
      noMuseumOpen: (): ReactElement => <img className={standInLook} src={missingWall} alt="no museum is open"/>,
      movingToAnOpenMuseum: (): ReactElement => <progress className={loadingLook} aria-label="loading gallery"/>,
      loading: (): ReactElement => <progress className={loadingLook} aria-label="loading gallery"/>
    })}
  </>;
};
