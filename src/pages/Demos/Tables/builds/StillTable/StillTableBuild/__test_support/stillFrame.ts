import {not} from '@ryandur/sand';
import {choicesMessage} from '../../../../readerChoices';
import {framedMessages} from '../../../../frame/__test_support/framedMessages';
import {titledFrame} from '../../../../frame/__test_support/titledFrame';

const title = 'the still table, in vanilla';

const found = (): Promise<HTMLIFrameElement> => titledFrame.found(title);

const choicesHeard = (): (() => number) => {
  const heard = framedMessages.heardFromLoad(title);
  return () => heard.filter(message => not(choicesMessage.heard(message).isNothing)).length;
};

export const stillFrame = {found, choicesHeard};
