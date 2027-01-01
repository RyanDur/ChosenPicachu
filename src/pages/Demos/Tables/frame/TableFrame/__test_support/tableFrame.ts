import {not} from '@ryandur/sand';
import {choicesMessage} from '../../../readerChoices';
import {historyTraversedMessage} from '../../historyTraversedMessage';
import {framedMessages} from '../../__test_support/framedMessages';
import {titledFrame} from '../../__test_support/titledFrame';

type HeardCounts = {readonly choices: () => number; readonly traversals: () => number};

const title = 'the table ordered by a measure, in vanilla';

const found = (): Promise<HTMLIFrameElement> => titledFrame.found(title);

const messagesHeard = (): HeardCounts => {
  const heard = framedMessages.heardFromLoad(title);
  return {
    choices: () => heard.filter(message => not(choicesMessage.heard(message).isNothing)).length,
    traversals: () => heard.filter(historyTraversedMessage.heard).length
  };
};

export const tableFrame = {found, messagesHeard};
