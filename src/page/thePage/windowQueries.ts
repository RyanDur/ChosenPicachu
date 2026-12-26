// a script, a media attribute and a sizes attribute can't read a style sheet's @custom-media or custom properties,
// so these repeat spacing.css's --phone-width, --narrow-window, --narrow-short-window's height
// and --window-without-gutters
const phoneHeldUpright = '(width <= 37.5em)';
const narrow = '(width <= 68.75em)';
const short = '(height <= 600px)';
const noGutters = '(width <= 96.6875em)';

export const windowQueries = {phoneHeldUpright, narrow, short, noGutters} as const;
