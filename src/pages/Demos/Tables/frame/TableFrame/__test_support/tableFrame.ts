import {choicesMessage} from '../../../readerChoices';
import {historyTraversedMessage} from '../../historyTraversedMessage';
import {titledFrame} from '../../__test_support/titledFrame';

type HeardCounts = {readonly choices: () => number; readonly traversals: () => number};

const found = (): Promise<HTMLIFrameElement> => titledFrame.found('the table ordered by a measure, in vanilla');

const heardBy = (frame: HTMLIFrameElement): HeardCounts => {
  const choices: boolean[] = [];
  const traversals: boolean[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) => {
    choicesMessage.heard(data).map(() => choices.push(true));
    if (historyTraversedMessage.heard(data)) traversals.push(true);
  });
  return {choices: () => choices.length, traversals: () => traversals.length};
};

export const tableFrame = {found, heardBy};
