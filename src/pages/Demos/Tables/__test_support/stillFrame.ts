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

export const stillFrame = {found, choicesHeardBy};
