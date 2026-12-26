import {windowQueries} from '@page/thePage';

const narrowAndShort = `${windowQueries.narrow} and ${windowQueries.short}` as const;

export const pictureSizes = {
  inTheGallery: `${narrowAndShort} 50vw, ${windowQueries.narrow} 100vw, ${windowQueries.noGutters} 50vw, 25vw`,
  onItsOwnPage: `${windowQueries.narrow} 100vw, 70vw`
} as const;
