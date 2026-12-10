import {ReaderChoices, choicesMessage} from '../../choicesMessage';

const says = (framed: Window, choices: ReaderChoices, origin = framed.origin): void => {
  framed.dispatchEvent(new MessageEvent('message', {data: choicesMessage.telling(choices), origin, source: framed.parent}));
};

export const framedPage = {says};
