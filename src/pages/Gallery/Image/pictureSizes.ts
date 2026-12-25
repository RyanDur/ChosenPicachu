// a sizes attribute can't read a custom property or a custom media, so these repeat
// spacing.css's --narrow-window, --narrow-short-window and --no-gutters
const narrowWindow = '(max-width: 68.75em)';
const shortWindow = '(max-height: 600px)';
const noGutters = '(max-width: 96.6875em)';

export const pictureSizes = {
  inTheGallery: `${narrowWindow} and ${shortWindow} 50vw, ${narrowWindow} 100vw, ${noGutters} 50vw, 25vw`,
  onItsOwnPage: `${narrowWindow} 100vw, 70vw`
};
