import {useLocation} from 'react-router';
import {useGalleryLinks} from './useGalleryLinks';

export const useOnTheGallery = (): boolean => {
  const {gallery} = useGalleryLinks();
  return useLocation().pathname === gallery;
};
