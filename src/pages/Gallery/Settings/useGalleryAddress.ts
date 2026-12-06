import {useContext} from 'react';
import {NavigateOptions, useNavigate} from 'react-router';
import {keepingThePlace} from '@navigation/search-params';
import {useGallery} from '@pages/Gallery/Context';
import {GalleryLinks} from '@pages/Gallery/Links';

export const useGalleryAddress = () => {
  const navigate = useNavigate();
  const {gallery} = useContext(GalleryLinks);
  const {addressWith, addressWithout} = useGallery();
  const goTo = (address: string, options?: NavigateOptions) => void navigate(address, {...keepingThePlace, ...options});

  return {
    update: (chosen: Parameters<typeof addressWith>[0], options?: NavigateOptions) =>
      goTo(addressWith(chosen, gallery), options),
    remove: (names: string[], options?: NavigateOptions) => goTo(addressWithout(names, gallery), options)
  };
};
