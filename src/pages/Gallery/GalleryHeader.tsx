import {FC} from 'react';
import {Header} from '@page';
import {GallerySettings} from '@pages/Gallery/Settings/GallerySettings';
import {galleryListing} from './galleryListing';

export const GalleryHeader: FC = () =>
  <Header pageName="Gallery" listed={galleryListing}>
    <GallerySettings/>
  </Header>;
