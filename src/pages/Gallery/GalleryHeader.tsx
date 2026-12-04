import {Header} from '@page';
import {GallerySettings} from '@pages/Gallery/Settings';
import {galleryListing} from './gallery-listing';

export const GalleryHeader = () =>
  <Header pageName="Gallery" listed={galleryListing}>
    <GallerySettings/>
  </Header>;
