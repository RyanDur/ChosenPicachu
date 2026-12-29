import {phoneQuery} from './phoneQuery';
import type {Page} from './pageContext';

export const phoneLayout = (media: Pick<Page, 'matchMedia'>) => {
  const phone = media.matchMedia(phoneQuery);
  return {
    isOn: (): boolean => phone.matches,
    changes: (tells: () => void): () => void => {
      phone.addEventListener('change', tells);
      return () => phone.removeEventListener('change', tells);
    }
  };
};
