import {FC} from 'react';
import {Paths} from '@navigation';
import {mainLook, PageError} from '@page';
import {GalleryProviders} from './Providers';
import {GalleryHeader} from './GalleryHeader';
import {MuseumDoors} from './MuseumDoors';

export const GalleryError: FC = () =>
  <GalleryProviders gallery={Paths.artGallery}>
    <MuseumDoors>
      <GalleryHeader/>
      <main className={mainLook}><PageError/></main>
    </MuseumDoors>
  </GalleryProviders>;
