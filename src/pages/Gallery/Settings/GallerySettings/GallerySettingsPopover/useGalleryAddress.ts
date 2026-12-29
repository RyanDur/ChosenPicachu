import {NavigateOptions} from 'react-router';
import {useGallery} from '@pages/Gallery/wall';
import {useGalleryLinks} from '@pages/Gallery/useGalleryLinks';

export const useGalleryAddress = () => {
  const {gallery} = useGalleryLinks();
  const {keep, without} = useGallery();

  return {
    choose: (chosen: Parameters<typeof keep>[0], options?: NavigateOptions) => keep(chosen, {...options, to: gallery}),
    leaveOut: (names: string[], options?: NavigateOptions) => without(names, {...options, to: gallery})
  };
};
