import {FC, ReactElement, useEffect} from 'react';
import {useLocation} from 'react-router';
import {useHydration} from '@components';
import {has, maybe, not, notEmpty} from '@ryandur/sand';
import {CarriedLink} from '@navigation/carriedLink';
import {unions} from '@components/unions';
import {ArtGallery} from '@pages/Gallery/ArtGallery';
import {Museum} from '@components/museums/museum';
import {availability, MuseumsAvailability, useMuseumsAvailability} from '@components/museums/availability';
import missingWall from '../../assets/icons/missing-wall.svg?url';
import {openingChoices} from '@pages/Gallery/openingChoices';
import {useGallery} from '@pages/Gallery/wall';
import './ArtGalleryPage.css';
import './StandIn.css';

type GalleryView =
  | {readonly type: 'wall'}
  | {readonly type: 'noMuseumOpen'}
  | {readonly type: 'movingToAnOpenMuseum'; readonly museum: Museum}
  | {readonly type: 'loading'};

const viewFor = (known: MuseumsAvailability, museum?: Museum): GalleryView => {
  const open = availability.openMuseums(known);
  if (open.some(offered => offered.museum === museum)) return {type: 'wall'};
  if (not(availability.allAnswered(known))) return {type: 'loading'};
  return maybe(open[0])
    .map((first): GalleryView => ({type: 'movingToAnOpenMuseum', museum: first.museum}))
    .orElse<GalleryView>({type: 'noMuseumOpen'});
};

export const ArtGalleryPage: FC = () => {
  const known = useMuseumsAvailability();
  const {'gallery-tab': museum, keep, addressWith} = useGallery();
  const {pathname} = useLocation();
  const hydrated = useHydration();

  const open = availability.openMuseums(known);
  const view = viewFor(known, museum);
  const movingTo = view.type === 'movingToAnOpenMuseum' ? view.museum : undefined;

  useEffect(() => {
    if (hydrated && has(movingTo)) keep({'gallery-tab': movingTo}, {replace: true});
  }, [hydrated, movingTo, keep]);

  return <>
    {notEmpty(open) && <nav aria-label="museums" className="museum-tabs tabs backdrop-strip">
      <ul className="tab-list">
        {open.map(offered => <li key={offered.museum} className="tab tabbed attentive">
          <CarriedLink className="path" preventScrollReset aria-current={offered.museum === museum ? 'page' : undefined}
            to={addressWith({
              'gallery-tab': offered.museum,
              'gallery-page': offered.museum === museum ? undefined : openingChoices.page
            }, pathname)}>{offered.display}</CarriedLink>
        </li>)}
      </ul>
    </nav>}
    {unions.caseOf(view, {
      wall: (): ReactElement => <ArtGallery/>,
      noMuseumOpen: (): ReactElement => <img className="stand-in" src={missingWall} alt="no museum is open"/>,
      movingToAnOpenMuseum: (): ReactElement => <progress className="loading spinning-dots" aria-label="loading gallery"/>,
      loading: (): ReactElement => <progress className="loading spinning-dots" aria-label="loading gallery"/>
    })}
  </>;
};
