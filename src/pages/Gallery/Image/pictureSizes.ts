import {windowQueries} from '@page/pageWindow';

const fewWordsWide = `${windowQueries.fewWordsWide} 100vw` as const;
const narrowAndShort = `${windowQueries.narrow} and ${windowQueries.short} 50vw` as const;
const narrow = `${windowQueries.narrow} 100vw` as const;

export const pictureSizes = {
  inTheGallery: `${fewWordsWide}, ${narrowAndShort}, ${narrow}, ${windowQueries.noGutters} 50vw, 25vw`,
  onItsOwnPage: `${narrow}, 70vw`
} as const;
