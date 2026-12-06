import {FC, ReactElement, useEffect} from 'react';
import {useLocation} from 'react-router';
import {useHydrated} from '@components';
import {has, matchOn, maybe, not, notEmpty} from '@ryandur/sand';
import {Tabs} from '@navigation/Tabs';
import {Loading} from '@components/Loading';
import {ArtGallery} from '@pages/Gallery/Art';
import {Source} from '@pages/Gallery/source';
import {museums} from '@pages/Gallery/museums';
import missingWall from '../../assets/icons/missing-wall.svg?url';
import {standInLook} from '@pages/Gallery/standInLook';
import '@pages/Gallery/StandIn.css';
import {opening} from '@pages/Gallery/opening';
import {useGallery, useKnownDoors} from '@pages/Gallery/Context';
import {Doors, doors} from '@pages/Gallery/doors';
import './ArtGalleryPage.css';

const settledIn = (doors: Doors): boolean => museums.all.every(({param}) => doors[param] !== 'unknown');

type Shown =
  | {readonly shown: 'wall'}
  | {readonly shown: 'noMuseumOpen'}
  | {readonly shown: 'movingToAnOpenMuseum'; readonly museum: Source}
  | {readonly shown: 'loading'};

const shownFor = (known: Doors, museum?: Source): Shown => {
  const open = doors.openIn(known);
  if (open.some(({param}) => param === museum)) return {shown: 'wall'};
  if (not(settledIn(known))) return {shown: 'loading'};
  return maybe(open[0])
    .map(({param}): Shown => ({shown: 'movingToAnOpenMuseum', museum: param}))
    .orElse<Shown>({shown: 'noMuseumOpen'});
};

const matchShown = matchOn<Shown['shown']>(['wall', 'noMuseumOpen', 'movingToAnOpenMuseum', 'loading']);

const theWall = ({shown}: Shown) => ({
  drawn: (cases: Record<Shown['shown'], () => ReactElement>): ReactElement | null => matchShown(shown, cases).orNull()
});

export const ArtGalleryPage: FC = () => {
  const known = useKnownDoors();
  const {'gallery-tab': museum, keep, addressWith} = useGallery();
  const {pathname} = useLocation();
  const hydrated = useHydrated();

  const open = doors.openIn(known);
  const shown = shownFor(known, museum);
  const movingTo = shown.shown === 'movingToAnOpenMuseum' ? shown.museum : undefined;

  useEffect(() => {
    if (hydrated && has(movingTo)) keep({'gallery-tab': movingTo}, {replace: true});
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
      movingToAnOpenMuseum: (): ReactElement => <Loading label="loading gallery"/>,
      loading: (): ReactElement => <Loading label="loading gallery"/>
    })}
  </>;
};
