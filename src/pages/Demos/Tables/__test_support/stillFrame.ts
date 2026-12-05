import {fireEvent, screen} from '@testing-library/react';
import {maybe} from '@ryandur/sand';
import {ReaderChoices, choicesMessage} from '../choicesMessage';
import {choicesAppliedMessage} from '../choicesAppliedMessage';

const found = async (): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle('the still table, in vanilla');
  expect(frame).toBeInstanceOf(HTMLIFrameElement);
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

const choicesHeardBy = (frame: HTMLIFrameElement): ReaderChoices[] => {
  const heard: ReaderChoices[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) => choicesMessage.heard(data).map(told => heard.push(told)));
  return heard;
};

const rebuilt = (frame: HTMLIFrameElement): void => {
  maybe(frame.contentDocument).map(framed => {
    framed.body = framed.createElement('body');
    fireEvent.load(frame);
  });
};

const saysItApplied = (frame: HTMLIFrameElement): void => {
  maybe(frame.contentWindow).map(framed =>
    fireEvent(window, new MessageEvent('message', {data: choicesAppliedMessage.telling(), origin: window.origin,
      source: framed})));
};

export const stillFrame = {found, choicesHeardBy, rebuilt, saysItApplied};
