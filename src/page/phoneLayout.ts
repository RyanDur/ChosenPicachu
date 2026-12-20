import {not} from '@ryandur/sand';
import {phoneQuery} from './phoneQuery';
import type {Page} from './ThePage';

export const phoneLayout = (media: Pick<Page, 'matchMedia'>) => {
  const phone = media.matchMedia(phoneQuery);
  return {
    isOn: (): boolean => phone.matches,
    changes: (tells: () => void): () => void => {
      phone.addEventListener('change', tells);
      return () => phone.removeEventListener('change', tells);
    },
    ends: (whenItEnds: () => void): void => phone.addEventListener('change', () => {
      if (not(phone.matches)) whenItEnds();
    })
  };
};
