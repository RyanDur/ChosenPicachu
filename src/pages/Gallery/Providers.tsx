import {FC, PropsWithChildren} from 'react';
import {GalleryLinksContext} from './galleryLinksContext';
import {WallProvider} from './wall';
import {EaselProvider} from './ArtPiece/easel';

export const GalleryProviders: FC<PropsWithChildren<{gallery: string}>> = ({gallery, children}) =>
  <GalleryLinksContext.Provider value={{gallery}}>
    <WallProvider>
      <EaselProvider>{children}</EaselProvider>
    </WallProvider>
  </GalleryLinksContext.Provider>;
