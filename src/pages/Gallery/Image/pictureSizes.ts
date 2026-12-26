import {windowQueries} from '@page';

const narrowAndShort = `${windowQueries.narrowWindow} and ${windowQueries.shortWindow}` as const;

export const pictureSizes = {
  inTheGallery: `${narrowAndShort} 50vw, ${windowQueries.narrowWindow} 100vw, ${windowQueries.noGutters} 50vw, 25vw`,
  onItsOwnPage: `${windowQueries.narrowWindow} 100vw, 70vw`
} as const;
