import {FC} from 'react';
import {Paths} from '@navigation';
import {mainLook} from '@page';
import {GalleryProviders} from '@pages/Gallery/Providers';
import {GalleryAside} from '@pages/Gallery/Settings';
import {GalleryNav} from '@pages/Gallery/Nav';
import {ArtGalleryPage} from './ArtGalleryPage';
import {GalleryError} from './GalleryError';
import {GalleryHeader} from './GalleryHeader';
import {MuseumDoors} from './MuseumDoors';
import {ToRenamedChoices} from './ToRenamedChoices';

export const ErrorBoundary = GalleryError;

export const Room: FC = () =>
  <ToRenamedChoices>
    <GalleryProviders gallery={Paths.artGallery}>
      <MuseumDoors>
        <GalleryHeader/>
        <GalleryAside/>
        <main className={mainLook}><ArtGalleryPage/></main>
        <footer id="app-footer" className="app-footer stick-to-bottom field backdrop-above"><GalleryNav id="gallery-nav"/></footer>
      </MuseumDoors>
    </GalleryProviders>
  </ToRenamedChoices>;
