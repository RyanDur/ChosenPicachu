import {ReaderChoices, choicesMessage} from '../../../../readerChoices';
import {titledFrame} from '../../../../frame/__test_support/titledFrame';

const found = (): Promise<HTMLIFrameElement> => titledFrame.found('the still table, in vanilla');

const choicesHeardBy = (frame: HTMLIFrameElement): ReaderChoices[] => {
  const heard: ReaderChoices[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) =>
    choicesMessage.heard(data).map(choices => heard.push(choices)));
  return heard;
};

export const stillFrame = {found, choicesHeardBy};
