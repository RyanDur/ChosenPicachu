import {FC} from 'react';
import {Paths} from '@navigation';
import {PageError} from '@page';
import {GalleryProviders} from './GalleryProviders';
import {GalleryHeader} from './GalleryHeader';
import {MuseumsAvailabilityProvider} from './museums/availability';

export const GalleryError: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumsAvailabilityProvider>
      <GalleryHeader/>
      <main className="app-main field in-view"><PageError/></main>
    </MuseumsAvailabilityProvider>
  </GalleryProviders>;
