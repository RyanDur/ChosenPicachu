import {ReaderChoices, choicesMessage} from '../../choicesMessage';
import {vanillaFrame} from '../../Frame/TableFrame/__test_support/vanillaFrame';

const found = (): Promise<HTMLIFrameElement> => vanillaFrame.found('the still table, in vanilla');

const choicesHeardBy = (frame: HTMLIFrameElement): ReaderChoices[] => {
  const heard: ReaderChoices[] = [];
  frame.contentWindow?.addEventListener('message', ({data}) => choicesMessage.heard(data).map(told => heard.push(told)));
  return heard;
};

export const stillFrame = {found, choicesHeardBy};
