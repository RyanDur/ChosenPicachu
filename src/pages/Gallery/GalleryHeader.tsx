import {FC} from 'react';
import {Header} from '@page/Header';
import {GallerySettings} from '@pages/Gallery/settings/GallerySettings';
import {galleryListing} from './galleryListing';

export const GalleryHeader: FC = () =>
  <Header pageName="Gallery" listed={galleryListing}>
    <GallerySettings/>
  </Header>;
