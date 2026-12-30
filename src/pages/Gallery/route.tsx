import {FC} from 'react';
import {Paths} from '@navigation';
import {GalleryProviders} from '@pages/Gallery/GalleryProviders';
import {GalleryAside} from '@pages/Gallery/settings';
import {GalleryNav} from '@pages/Gallery/GalleryNav';
import {ArtGalleryPage} from './ArtGalleryPage';
import {GalleryError} from './GalleryError';
import {GalleryHeader} from './GalleryHeader';
import {MuseumsAvailabilityProvider} from '@components/museums/availability';
import {opening} from './opening';

export const ErrorBoundary = GalleryError;

export const Room: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumsAvailabilityProvider worksOnAWall={opening.size}>
      <GalleryHeader/>
      <GalleryAside/>
      <main className="app-main field in-view"><ArtGalleryPage/></main>
      <footer id="app-footer" className="app-footer stick-to-bottom field backdrop-above"><GalleryNav id="gallery-nav"/></footer>
    </MuseumsAvailabilityProvider>
  </GalleryProviders>;
