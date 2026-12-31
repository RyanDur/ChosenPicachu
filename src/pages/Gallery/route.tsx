import {FC} from 'react';
import {Paths} from '@navigation';
import {GalleryProviders} from '@pages/Gallery/GalleryProviders';
import {PageControl} from '@pages/Gallery/settings/PageControl';
import {GalleryNav} from '@pages/Gallery/GalleryNav';
import {ArtGalleryPage} from './ArtGalleryPage';
import {GalleryError} from './GalleryError';
import {GalleryHeader} from './GalleryHeader';
import {MuseumsAvailabilityProvider} from '@components/museums/availability';
import {useGalleryCollections} from './useGalleryCollections';
import {openingChoices} from './openingChoices';
import './GalleryBars.css';
import './StandingSettings.css';

export const ErrorBoundary = GalleryError;

export const Room: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumsAvailabilityProvider collections={useGalleryCollections()} wallWorkCount={openingChoices.size}>
      <GalleryHeader/>
      <aside className="filter field backdrop-below settings-standing" aria-label="gallery settings">
        <PageControl/>
      </aside>
      <main className="app-main field in-view"><ArtGalleryPage/></main>
      <footer id="app-footer" className="app-footer stick-to-bottom field backdrop-above"><GalleryNav id="gallery-nav"/></footer>
    </MuseumsAvailabilityProvider>
  </GalleryProviders>;
