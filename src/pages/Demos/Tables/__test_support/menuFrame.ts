import {screen} from '@testing-library/react';
import {choicesMessage} from '../choicesMessage';
import {historyTraversedMessage} from '../historyTraversedMessage';

type Heard = {readonly choices: () => number; readonly traversals: () => number};

const found = async (): Promise<HTMLIFrameElement> => {
  const frame = await screen.findByTitle('the table ordered by a measure, in vanilla');
  return frame instanceof HTMLIFrameElement ? frame : document.createElement('iframe');
};

const heardBy = (frame: HTMLIFrameElement): Heard => {
  const choices: boolean[] = [];
  const traversals: boolean[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) => {
    choicesMessage.heard(data).map(() => choices.push(true));
    if (historyTraversedMessage.heard(data)) traversals.push(true);
  });
  return {choices: () => choices.length, traversals: () => traversals.length};
};

export const menuFrame = {found, heardBy};
