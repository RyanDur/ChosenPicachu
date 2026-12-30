import {useLocation} from 'react-router';
import {useGalleryLinks} from './useGalleryLinks';

export const useGalleryPresence = (): boolean => {
  const {gallery} = useGalleryLinks();
  return useLocation().pathname === gallery;
};
