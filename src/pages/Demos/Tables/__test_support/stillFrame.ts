import {screen} from '@testing-library/react';
import {ReaderChoices, choicesMessage} from '../choicesMessage';

const found = async (): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle('the still table, in vanilla');
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

const choicesHeardBy = (frame: HTMLIFrameElement): ReaderChoices[] => {
  const heard: ReaderChoices[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) => choicesMessage.heard(data).map(told => heard.push(told)));
  return heard;
};

// stands in for Firefox's This Frame > Reload Frame, which a reader can choose and no journey can reach.
// jsdom builds a frame's document again only on a navigation, and gives the frame a new window for it, so the
// choices told to the new document are heard there
const rebuilt = (frame: HTMLIFrameElement): ReaderChoices[] => {
  frame.setAttribute('src', 'about:blank');
  return choicesHeardBy(frame);
};

export const stillFrame = {found, choicesHeardBy, rebuilt};
