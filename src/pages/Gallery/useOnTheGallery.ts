import {useLocation} from 'react-router';
import {useGalleryLinks} from '@pages/Gallery/useGalleryLinks';

export const useOnTheGallery = (): boolean => {
  const {gallery} = useGalleryLinks();
  return useLocation().pathname === gallery;
};
