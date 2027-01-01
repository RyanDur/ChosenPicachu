import {onTestFinished} from 'vitest';

// A frame can load before a spec has found it, and a browser sends a message only to who is listening by then
const heardFromLoad = (title: string): readonly unknown[] => {
  const heard: unknown[] = [];
  const listening = new AbortController();
  onTestFinished(() => listening.abort());
  document.addEventListener('load', ({target}) => {
    if (target instanceof HTMLIFrameElement && target.title === title) {
      target.contentWindow?.addEventListener('message', ({data}) => heard.push(data));
    }
  }, {capture: true, signal: listening.signal});
  return heard;
};

export const framedMessages = {heardFromLoad};
