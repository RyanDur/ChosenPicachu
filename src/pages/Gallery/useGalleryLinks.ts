import {useContext} from 'react';
import {GalleryLinks, GalleryLinksContext} from './galleryLinksContext';

export const useGalleryLinks = (): GalleryLinks => useContext(GalleryLinksContext);
