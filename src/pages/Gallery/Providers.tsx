import {FC, PropsWithChildren} from 'react';
import {GalleryLinks} from './Links';
import {GalleryContext} from './Context';
import {ArtPieceContext} from './ArtPiece/Context';
import {MovesContext} from './moves';

export const GalleryProviders: FC<PropsWithChildren<{gallery: string}>> = ({gallery, children}) =>
  <GalleryLinks.Provider value={{gallery}}>
    <GalleryContext>
      <ArtPieceContext><MovesContext>{children}</MovesContext></ArtPieceContext>
    </GalleryContext>
  </GalleryLinks.Provider>;
