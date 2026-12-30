import {FC} from 'react';
import {Paths} from '@navigation';
import {PageError} from '@page/closedRoom';
import {GalleryProviders} from './GalleryProviders';
import {GalleryHeader} from './GalleryHeader';
import {MuseumsAvailabilityProvider} from '@components/museums/availability';
import {galleryCollections} from './galleryCollections';
import {openingChoices} from './openingChoices';

export const GalleryError: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumsAvailabilityProvider availabilityOf={galleryCollections.availabilityOf} wallWorkCount={openingChoices.size}>
      <GalleryHeader/>
      <main className="app-main field in-view"><PageError/></main>
    </MuseumsAvailabilityProvider>
  </GalleryProviders>;
