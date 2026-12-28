import {FC} from 'react';
import {Paths} from '@navigation';
import {PageError} from '@page';
import {GalleryProviders} from './Providers';
import {GalleryHeader} from './GalleryHeader';
import {MuseumDoors} from './MuseumDoors';

export const GalleryError: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumDoors>
      <GalleryHeader/>
      <main className="app-main field in-view"><PageError/></main>
    </MuseumDoors>
  </GalleryProviders>;
