const fromItsPage = (framed: Window, {source, origin}: MessageEvent): boolean =>
  source === framed.parent && origin === framed.origin;

export const framedMessages = {fromItsPage};
