// a column-reverse log sits at its end when it is scrolled to 0 and scrolls back below 0; a zoomed view can leave
// its end a fraction of a pixel short of 0
export const logIsAtItsEnd = (scrollTop: number): boolean => scrollTop > -1;
