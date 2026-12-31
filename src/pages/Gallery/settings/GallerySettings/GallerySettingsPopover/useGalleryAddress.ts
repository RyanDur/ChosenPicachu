import {useGallery} from '@pages/Gallery/wall';
import {useGalleryLinks} from '@pages/Gallery/galleryLinks';

export const useGalleryAddress = () => {
  const {gallery} = useGalleryLinks();
  const {keep, without} = useGallery();

  return {
    choose: (chosen: Parameters<typeof keep>[0]) => keep(chosen, {to: gallery}),
    chooseFromTop: (chosen: Parameters<typeof keep>[0]) => keep(chosen, {to: gallery, preventScrollReset: false}),
    leaveOut: (names: string[]) => without(names, {to: gallery})
  };
};
