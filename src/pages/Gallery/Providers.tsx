import {FC, PropsWithChildren} from 'react';
import {GalleryLinks} from './galleryLinks';
import {WallProvider} from './wall';
import {EaselProvider} from './ArtPiece/easel';

export const GalleryProviders: FC<PropsWithChildren<{gallery: string}>> = ({gallery, children}) =>
  <GalleryLinks.Provider value={{gallery}}>
    <WallProvider>
      <EaselProvider>{children}</EaselProvider>
    </WallProvider>
  </GalleryLinks.Provider>;
