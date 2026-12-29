import {createContext} from 'react';

export type GalleryLinks = {readonly gallery: string};

export const GalleryLinksContext = createContext<GalleryLinks>({gallery: '/'});
