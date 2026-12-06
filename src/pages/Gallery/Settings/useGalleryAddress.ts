import {useContext} from 'react';
import {NavigateOptions} from 'react-router';
import {useGallery} from '@pages/Gallery/Context';
import {GalleryLinks} from '@pages/Gallery/Links';

export const useGalleryAddress = () => {
  const {gallery} = useContext(GalleryLinks);
  const {keep, without} = useGallery();

  return {
    update: (chosen: Parameters<typeof keep>[0], options?: NavigateOptions) => keep(chosen, {...options, at: gallery}),
    remove: (names: string[], options?: NavigateOptions) => without(names, {...options, at: gallery})
  };
};
