import {FC, PropsWithChildren} from 'react';
import {GalleryLinks} from './Links';
import {GalleryContext} from './Context';
import {ArtPieceContext} from './ArtPiece/Context';
import {BackAndForwardContext} from './BackAndForward';

export const GalleryProviders: FC<PropsWithChildren<{gallery: string}>> = ({gallery, children}) =>
  <GalleryLinks.Provider value={{gallery}}>
    <GalleryContext>
      <BackAndForwardContext>
        <ArtPieceContext>{children}</ArtPieceContext>
      </BackAndForwardContext>
    </GalleryContext>
  </GalleryLinks.Provider>;
