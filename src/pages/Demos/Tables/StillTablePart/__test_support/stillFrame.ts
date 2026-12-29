import {ReaderChoices, choicesMessage} from '../../choicesMessage';
import {titledFrame} from '../../Frame/__test_support/titledFrame';

const found = (): Promise<HTMLIFrameElement> => titledFrame.found('the still table, in vanilla');

const choicesHeardBy = (frame: HTMLIFrameElement): ReaderChoices[] => {
  const heard: ReaderChoices[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) => choicesMessage.heard(data).map(told => heard.push(told)));
  return heard;
};

export const stillFrame = {found, choicesHeardBy};
