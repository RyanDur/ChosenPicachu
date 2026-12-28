import {useContext} from 'react';
import {NavigateOptions} from 'react-router';
import {useGallery} from '@pages/Gallery/Context';
import {GalleryLinks} from '@pages/Gallery/galleryLinks';

export const useGalleryAddress = () => {
  const {gallery} = useContext(GalleryLinks);
  const {keep, without} = useGallery();

  return {
    choose: (chosen: Parameters<typeof keep>[0], options?: NavigateOptions) => keep(chosen, {...options, to: gallery}),
    leaveOut: (names: string[], options?: NavigateOptions) => without(names, {...options, to: gallery})
  };
};
