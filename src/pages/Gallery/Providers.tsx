import {FC, PropsWithChildren} from 'react';
import {GalleryLinks} from './Links';
import {GalleryContext} from './Context';
import {ArtPieceContext} from './ArtPiece/Context';
import {FormRedrawsContext} from './FormRedraws';

export const GalleryProviders: FC<PropsWithChildren<{gallery: string}>> = ({gallery, children}) =>
  <GalleryLinks.Provider value={{gallery}}>
    <GalleryContext>
      <FormRedrawsContext>
        <ArtPieceContext>{children}</ArtPieceContext>
      </FormRedrawsContext>
    </GalleryContext>
  </GalleryLinks.Provider>;
