import {FC} from 'react';
import {Paths} from '@navigation';
import {PageError} from '@page/closedRoom';
import {GalleryProviders} from './GalleryProviders';
import {GalleryHeader} from './GalleryHeader';
import {MuseumsAvailabilityProvider} from '@components/museums/availability';
import {useGalleryCollections} from './useGalleryCollections';
import {openingChoices} from './openingChoices';

export const GalleryError: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumsAvailabilityProvider collections={useGalleryCollections()} wallWorkCount={openingChoices.size}>
      <GalleryHeader/>
      <main className="app-main field in-view"><PageError/></main>
    </MuseumsAvailabilityProvider>
  </GalleryProviders>;
